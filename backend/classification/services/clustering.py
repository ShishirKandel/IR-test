"""
K-means Clustering

Document classification using K-means clustering with TF-IDF vectorization.
"""

import os
import logging
import pickle
from typing import Dict, List

import numpy as np
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.cluster import KMeans
from sklearn.metrics import silhouette_score

from search_engine.services.preprocessor import preprocess_text, get_preprocessor

logger = logging.getLogger(__name__)

# Model save directory
MODEL_DIR = os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(__file__))), 'models')


class KMeansClusterer:
    """
    K-means clustering for document classification.
    
    Uses TF-IDF vectorization and K-means with k=3 (3 categories).
    """
    
    def __init__(self, n_clusters: int = 3):
        self.n_clusters = n_clusters
        self.vectorizer = TfidfVectorizer(max_features=5000, ngram_range=(1, 2))
        self.kmeans = KMeans(n_clusters=n_clusters, random_state=42, n_init=10)
        self.is_trained = False
        self.silhouette_score = None
        self.cluster_labels = {}  # Map cluster ID to category name
        self._load_model()
    
    def _load_model(self):
        """Load pre-trained model if available."""
        model_path = os.path.join(MODEL_DIR, 'kmeans.pkl')
        
        if os.path.exists(model_path):
            try:
                with open(model_path, 'rb') as f:
                    data = pickle.load(f)
                    self.vectorizer = data['vectorizer']
                    self.kmeans = data['kmeans']
                    self.cluster_labels = data['cluster_labels']
                    self.silhouette_score = data.get('silhouette_score')
                    self.is_trained = True
                    logger.info("Loaded pre-trained K-means model")
            except Exception as e:
                logger.error(f"Error loading model: {e}")
    
    def _save_model(self):
        """Save trained model to file."""
        os.makedirs(MODEL_DIR, exist_ok=True)
        model_path = os.path.join(MODEL_DIR, 'kmeans.pkl')
        
        try:
            with open(model_path, 'wb') as f:
                pickle.dump({
                    'vectorizer': self.vectorizer,
                    'kmeans': self.kmeans,
                    'cluster_labels': self.cluster_labels,
                    'silhouette_score': self.silhouette_score
                }, f)
            logger.info("Saved K-means model")
        except Exception as e:
            logger.error(f"Error saving model: {e}")
    
    def train(self, texts: List[str], labels: List[str] = None) -> Dict:
        """
        Train the clusterer on the provided data.
        
        Args:
            texts: List of document texts
            labels: Optional list of true labels (for cluster-to-category mapping)
            
        Returns:
            Training results including silhouette score
        """
        logger.info(f"Training K-means on {len(texts)} documents...")
        
        # Preprocess all texts
        processed_texts = [preprocess_text(text) for text in texts]
        
        # Vectorize
        X = self.vectorizer.fit_transform(processed_texts)
        
        # Train K-means
        self.kmeans.fit(X)
        cluster_assignments = self.kmeans.labels_
        
        # Calculate silhouette score
        if len(set(cluster_assignments)) > 1:
            self.silhouette_score = silhouette_score(X, cluster_assignments)
        else:
            self.silhouette_score = 0.0
        
        # Map clusters to category names if labels provided
        if labels:
            self._map_clusters_to_categories(cluster_assignments, labels)
        else:
            # Use generic names
            self.cluster_labels = {i: f"Cluster_{i}" for i in range(self.n_clusters)}
        
        self.is_trained = True
        self._save_model()
        
        logger.info(f"Training complete. Silhouette score: {self.silhouette_score:.4f}")
        
        return {
            'status': 'success',
            'silhouette_score': self.silhouette_score,
            'n_documents': len(texts),
            'cluster_labels': self.cluster_labels
        }
    
    def _map_clusters_to_categories(self, cluster_assignments: np.ndarray, labels: List[str]):
        """Map clusters to category names based on majority vote."""
        from collections import Counter
        
        categories = list(set(labels))
        
        for cluster_id in range(self.n_clusters):
            # Get all labels for documents in this cluster
            cluster_labels = [labels[i] for i, c in enumerate(cluster_assignments) if c == cluster_id]
            
            if cluster_labels:
                # Majority vote
                most_common = Counter(cluster_labels).most_common(1)[0][0]
                self.cluster_labels[cluster_id] = most_common
            else:
                self.cluster_labels[cluster_id] = f"Cluster_{cluster_id}"
    
    def train_from_database(self) -> Dict:
        """
        Train the clusterer using training documents from the database.
        """
        from classification.models import TrainingDocument
        
        documents = TrainingDocument.objects.select_related('category').all()
        
        if documents.count() < 10:
            raise ValueError(f"Not enough training documents. Found {documents.count()}, need at least 10.")
        
        texts = [doc.text for doc in documents]
        labels = [doc.category.name for doc in documents]
        
        return self.train(texts, labels)
    
    def classify(self, text: str) -> Dict:
        """
        Classify a document by finding its cluster.
        
        Args:
            text: Input text to classify
            
        Returns:
            Classification result with category, confidence, and cluster info
        """
        # Handle None input
        if text is None:
            text = ""
        
        # Get preprocessing info
        preprocessor = get_preprocessor()
        preprocessing_info = preprocessor.get_preprocessing_info(text)
        
        # Edge case: empty or whitespace-only input
        if not text or not text.strip():
            return {
                'category': 'unknown',
                'confidence': 0.0,
                'probabilities': {},
                'message': 'Empty or whitespace-only input',
                'preprocessing_info': preprocessing_info
            }
        
        if not self.is_trained:
            # Try to train from database
            try:
                self.train_from_database()
            except Exception as e:
                return {
                    'category': 'unknown',
                    'confidence': 0.0,
                    'probabilities': {},
                    'message': f'Model not trained: {e}',
                    'preprocessing_info': preprocessing_info
                }
        
        # Preprocess text
        processed_text = preprocess_text(text)
        
        # Edge case: all tokens removed by preprocessing
        if not processed_text.strip():
            return {
                'category': 'unknown',
                'confidence': 0.0,
                'probabilities': {},
                'message': 'No meaningful tokens after preprocessing (stopwords/special chars only)',
                'preprocessing_info': preprocessing_info
            }
        
        try:
            # Vectorize
            text_vec = self.vectorizer.transform([processed_text])
            
            # Check if vector is all zeros (unknown vocabulary)
            if text_vec.nnz == 0:
                return {
                    'category': 'unknown',
                    'confidence': 0.0,
                    'probabilities': {},
                    'message': 'No known vocabulary terms found',
                    'preprocessing_info': preprocessing_info
                }
            
            # Predict cluster
            cluster_id = self.kmeans.predict(text_vec)[0]
            
            # Calculate distances to all centroids
            distances = self.kmeans.transform(text_vec)[0]
            
            # Convert distances to similarity scores (inverse distance)
            # Smaller distance = higher similarity
            max_dist = max(distances) if max(distances) > 0 else 1
            similarities = [max(0, max_dist - d) for d in distances]
            total_sim = sum(similarities) if sum(similarities) > 0 else 1
            
            # Create probability-like scores
            probabilities = {}
            for i, sim in enumerate(similarities):
                category = self.cluster_labels.get(i, f"Cluster_{i}")
                probabilities[category] = round(sim / total_sim, 4)
            
            # Get predicted category
            category = self.cluster_labels.get(cluster_id, f"Cluster_{cluster_id}")
            confidence = probabilities.get(category, 0.0)
            
            # Generate explanation
            if confidence >= 0.8:
                conf_level = "high"
            elif confidence >= 0.6:
                conf_level = "moderate"
            else:
                conf_level = "low"
            
            explanation = f"K-means clustering assigned this text to the '{category}' cluster with {confidence*100:.1f}% similarity. This is a {conf_level}-confidence assignment based on TF-IDF feature distance to cluster centroids."
            
            return {
                'category': category,
                'confidence': round(float(confidence), 4),
                'probabilities': probabilities,
                'cluster_id': int(cluster_id),
                'explanation': explanation,
                'preprocessing_info': preprocessing_info
            }
            
        except Exception as e:
            logger.error(f"K-means classification error: {e}")
            return {
                'category': 'unknown',
                'confidence': 0.0,
                'probabilities': {},
                'message': f'Classification error: {str(e)}',
                'preprocessing_info': preprocessing_info
            }
