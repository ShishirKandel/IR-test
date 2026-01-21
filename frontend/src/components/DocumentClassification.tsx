/**
 * Document Classification Component
 * 
 * Interface for classifying text using Naive Bayes or K-means.
 */

import { useState } from 'react';
import { classifyText, getModelInfo } from '../services/api';
import type { ClassificationResult, ModelInfo } from '../types';
import './DocumentClassification.css';

const SAMPLE_TEXTS = {
    business: "The quarterly earnings report shows significant revenue growth, with the company's stock price increasing after the merger announcement.",
    entertainment: "The blockbuster movie premiered to rave reviews at the international film festival, with the celebrity cast attending the red carpet event.",
    health: "Clinical trials show promising results for the new cancer treatment, with improved patient outcomes and fewer side effects."
};

export default function DocumentClassification() {
    const [text, setText] = useState('');
    const [modelType, setModelType] = useState<'naive_bayes' | 'logistic_regression' | 'kmeans'>('naive_bayes');
    const [result, setResult] = useState<ClassificationResult | null>(null);
    const [modelInfo, setModelInfo] = useState<ModelInfo | null>(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const handleClassify = async () => {
        if (!text.trim()) {
            setError('Please enter text to classify');
            return;
        }

        setLoading(true);
        setError(null);

        try {
            const response = await classifyText(text, modelType);
            setResult(response);
        } catch (err) {
            console.error('Classification error:', err);
            setError('Classification failed. Make sure the backend is running and models are trained.');
        } finally {
            setLoading(false);
        }
    };

    const loadSampleText = (category: keyof typeof SAMPLE_TEXTS) => {
        setText(SAMPLE_TEXTS[category]);
        setResult(null);
    };

    const loadModelInfo = async () => {
        try {
            const info = await getModelInfo();
            setModelInfo(info);
        } catch (err) {
            console.error('Failed to load model info:', err);
        }
    };

    const getCategoryColor = (category: string): string => {
        const colors: Record<string, string> = {
            business: '#1a73e8',
            entertainment: '#ea4335',
            health: '#34a853',
        };
        return colors[category.toLowerCase()] || '#5f6368';
    };

    return (
        <div className="classification-container">
            <div className="classification-header">
                <h1 className="classification-title">Document Classification</h1>
                <p className="classification-subtitle">
                    Classify text into Business, Entertainment, or Health categories
                </p>
            </div>

            <div className="model-selector">
                <label className="model-option">
                    <input
                        type="radio"
                        name="model"
                        value="naive_bayes"
                        checked={modelType === 'naive_bayes'}
                        onChange={() => setModelType('naive_bayes')}
                    />
                    <span className="model-label">
                        <strong>Naive Bayes</strong>
                        <small>Probabilistic classifier</small>
                    </span>
                </label>
                <label className="model-option">
                    <input
                        type="radio"
                        name="model"
                        value="logistic_regression"
                        checked={modelType === 'logistic_regression'}
                        onChange={() => setModelType('logistic_regression')}
                    />
                    <span className="model-label">
                        <strong>Logistic Regression</strong>
                        <small>Linear classifier</small>
                    </span>
                </label>
                <label className="model-option">
                    <input
                        type="radio"
                        name="model"
                        value="kmeans"
                        checked={modelType === 'kmeans'}
                        onChange={() => setModelType('kmeans')}
                    />
                    <span className="model-label">
                        <strong>K-means</strong>
                        <small>Clustering approach</small>
                    </span>
                </label>
                <button className="info-button" onClick={loadModelInfo}>
                    ℹ️ Model Info
                </button>
            </div>

            <div className="sample-texts">
                <span>Try sample:</span>
                <button onClick={() => loadSampleText('business')}>Business</button>
                <button onClick={() => loadSampleText('entertainment')}>Entertainment</button>
                <button onClick={() => loadSampleText('health')}>Health</button>
            </div>

            <div className="input-section">
                <textarea
                    className="text-input"
                    placeholder="Enter text to classify..."
                    value={text}
                    onChange={(e) => setText(e.target.value)}
                    rows={6}
                />
                <div className="input-actions">
                    <span className="char-count">{text.length} characters</span>
                    <button
                        className="classify-button"
                        onClick={handleClassify}
                        disabled={loading}
                    >
                        {loading ? 'Classifying...' : 'Classify Text'}
                    </button>
                </div>
            </div>

            {error && (
                <div className="error-message">
                    ⚠️ {error}
                </div>
            )}

            {result && (
                <div className="result-section">
                    <div
                        className="result-category"
                        style={{ backgroundColor: getCategoryColor(result.category) }}
                    >
                        <span className="category-label">Predicted Category</span>
                        <span className="category-value">{result.category}</span>
                        <span className="confidence-value">
                            {(result.confidence * 100).toFixed(1)}% confidence
                        </span>
                    </div>

                    <div className="probabilities">
                        <h4>Category Probabilities</h4>
                        {Object.entries(result.probabilities).map(([category, prob]) => (
                            <div key={category} className="probability-bar">
                                <span className="probability-label">{category}</span>
                                <div className="probability-track">
                                    <div
                                        className="probability-fill"
                                        style={{
                                            width: `${prob * 100}%`,
                                            backgroundColor: getCategoryColor(category),
                                        }}
                                    />
                                </div>
                                <span className="probability-value">{(prob * 100).toFixed(1)}%</span>
                            </div>
                        ))}
                    </div>

                    {result.explanation && (
                        <div className="result-explanation">
                            <h4>Analysis</h4>
                            <p>{result.explanation}</p>
                        </div>
                    )}

                    <div className="result-meta">
                        <span>Model: {result.model_used}</span>
                        {result.preprocessing_info && (
                            <span>
                                Tokens: {result.preprocessing_info.processed_token_count}
                                (from {result.preprocessing_info.original_word_count} words)
                            </span>
                        )}
                    </div>
                </div>
            )}

            {modelInfo && (
                <div className="model-info-panel">
                    <h4>Model Information</h4>
                    <p>Training documents: {modelInfo.training_documents_count}</p>
                    <p>Categories: {modelInfo.categories.join(', ')}</p>
                    {modelInfo.models.naive_bayes && (
                        <p>
                            Naive Bayes: {modelInfo.models.naive_bayes.is_trained ? 'Trained' : 'Not trained'}
                            {modelInfo.models.naive_bayes.accuracy &&
                                ` (Accuracy: ${(modelInfo.models.naive_bayes.accuracy * 100).toFixed(1)}%)`}
                        </p>
                    )}
                    {modelInfo.models.kmeans && (
                        <p>
                            K-means: {modelInfo.models.kmeans.is_trained ? 'Trained' : 'Not trained'}
                            {modelInfo.models.kmeans.silhouette_score &&
                                ` (Silhouette: ${modelInfo.models.kmeans.silhouette_score.toFixed(3)})`}
                        </p>
                    )}
                    <button onClick={() => setModelInfo(null)}>Close</button>
                </div>
            )}
        </div>
    );
}
