"""
Train Models Management Command

Trains the Naive Bayes, Logistic Regression, and K-means classification models.
Usage: python manage.py train_models
"""

from django.core.management.base import BaseCommand
from classification.services.classifier import NaiveBayesClassifier
from classification.services.clustering import KMeansClusterer
from classification.services.logistic_regression import LogisticRegressionClassifier


class Command(BaseCommand):
    help = 'Train classification models (Naive Bayes, Logistic Regression, and K-means)'

    def add_arguments(self, parser):
        parser.add_argument(
            '--model',
            type=str,
            choices=['naive_bayes', 'logistic_regression', 'kmeans', 'all'],
            default='all',
            help='Which model to train (default: all)'
        )

    def handle(self, *args, **options):
        model_type = options['model']
        
        if model_type in ['naive_bayes', 'all']:
            self.stdout.write('Training Naive Bayes classifier...')
            try:
                nb = NaiveBayesClassifier()
                result = nb.train_from_database()
                self.stdout.write(self.style.SUCCESS(
                    f"Naive Bayes trained!\n"
                    f"  Accuracy: {result['accuracy']:.4f}\n"
                    f"  Training samples: {result['train_size']}\n"
                    f"  Test samples: {result['test_size']}"
                ))
            except Exception as e:
                self.stdout.write(self.style.ERROR(f'Naive Bayes training failed: {e}'))
        
        if model_type in ['logistic_regression', 'all']:
            self.stdout.write('Training Logistic Regression classifier...')
            try:
                lr = LogisticRegressionClassifier()
                result = lr.train_from_database()
                self.stdout.write(self.style.SUCCESS(
                    f"Logistic Regression trained!\n"
                    f"  Accuracy: {result['accuracy']:.4f}\n"
                    f"  Training samples: {result['train_size']}\n"
                    f"  Test samples: {result['test_size']}"
                ))
            except Exception as e:
                self.stdout.write(self.style.ERROR(f'Logistic Regression training failed: {e}'))
        
        if model_type in ['kmeans', 'all']:
            self.stdout.write('Training K-means clusterer...')
            try:
                km = KMeansClusterer()
                result = km.train_from_database()
                self.stdout.write(self.style.SUCCESS(
                    f"K-means trained!\n"
                    f"  Silhouette score: {result['silhouette_score']:.4f}\n"
                    f"  Documents: {result['n_documents']}\n"
                    f"  Cluster labels: {result['cluster_labels']}"
                ))
            except Exception as e:
                self.stdout.write(self.style.ERROR(f'K-means training failed: {e}'))
        
        self.stdout.write(self.style.SUCCESS('Model training complete!'))
