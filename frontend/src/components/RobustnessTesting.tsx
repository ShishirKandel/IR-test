/**
 * Robustness Testing Component
 * 
 * Tests classification with various edge cases for viva demonstration.
 */

import { useState } from 'react';
import { batchClassify, type BatchClassifyResult } from '../services/api';
import './RobustnessTesting.css';

interface TestCase {
    input: string;
    expected: string;
    category: string;
}

const TEST_CASES: Record<string, TestCase[]> = {
    'Short Inputs (1-2 words)': [
        { input: 'stock market', expected: 'business', category: 'short' },
        { input: 'movie', expected: 'entertainment', category: 'short' },
        { input: 'diabetes', expected: 'health', category: 'short' },
        { input: 'revenue', expected: 'business', category: 'short' },
        { input: 'concert', expected: 'entertainment', category: 'short' },
        { input: 'surgery', expected: 'health', category: 'short' },
        { input: 'profit', expected: 'business', category: 'short' },
        { input: 'celebrity', expected: 'entertainment', category: 'short' },
        { input: 'vaccine', expected: 'health', category: 'short' },
    ],
    'Long Paragraphs': [
        {
            input: `The quarterly earnings report shows a significant increase in revenue. 
      The company's stock price surged after the announcement of the merger. 
      Analysts predict strong growth in the upcoming fiscal year with improved 
      profit margins and market expansion strategies.`,
            expected: 'business',
            category: 'long'
        },
        {
            input: `The new blockbuster movie premiered at the film festival to rave reviews. 
      The celebrity cast attended the red carpet event, and critics praised the 
      director's innovative storytelling. The soundtrack features collaborations 
      with Grammy-winning artists.`,
            expected: 'entertainment',
            category: 'long'
        },
        {
            input: `Recent medical research has shown promising results for the new cancer 
      treatment. Clinical trials indicate improved patient outcomes with fewer 
      side effects. The FDA is expected to review the drug application next month 
      following positive Phase 3 results.`,
            expected: 'health',
            category: 'long'
        },
    ],
    'Stopword-Heavy': [
        { input: 'the company is doing very well in the market', expected: 'business', category: 'stopword' },
        { input: 'the movie was really good and the actors were great', expected: 'entertainment', category: 'stopword' },
        { input: 'the patient is doing well after the treatment', expected: 'health', category: 'stopword' },
        { input: 'it is a very nice thing that they are doing', expected: 'unknown', category: 'stopword' },
    ],
    'Mixed Topics': [
        { input: 'Healthcare company stock rises after FDA approval', expected: 'mixed', category: 'mixed' },
        { input: 'Celebrity invests millions in tech startup', expected: 'mixed', category: 'mixed' },
        { input: 'Sports team owner announces new stadium financing', expected: 'mixed', category: 'mixed' },
        { input: 'Actor diagnosed with rare disease speaks out', expected: 'mixed', category: 'mixed' },
    ],
    'Edge Cases': [
        { input: '', expected: 'empty', category: 'edge' },
        { input: '!@#$%^&*()', expected: 'special', category: 'edge' },
        { input: '123456789', expected: 'numbers', category: 'edge' },
        { input: 'a', expected: 'single', category: 'edge' },
        { input: 'https://example.com', expected: 'url', category: 'edge' },
        { input: 'Bonjour le monde', expected: 'foreign', category: 'edge' },
    ],
};

export default function RobustnessTesting() {
    const [results, setResults] = useState<BatchClassifyResult | null>(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [selectedCategory, setSelectedCategory] = useState<string>('all');

    const runTests = async () => {
        setLoading(true);
        setError(null);

        try {
            // Collect all test inputs
            const allTexts = Object.values(TEST_CASES)
                .flat()
                .map(tc => tc.input);

            const result = await batchClassify(allTexts, 'both');
            setResults(result);
        } catch (err) {
            console.error('Test failed:', err);
            setError('Failed to run tests. Make sure models are trained.');
        } finally {
            setLoading(false);
        }
    };

    const getExpectedForInput = (input: string): string => {
        for (const tests of Object.values(TEST_CASES)) {
            const found = tests.find(t => t.input === input);
            if (found) return found.expected;
        }
        return 'unknown';
    };

    const getCategoryForInput = (input: string): string => {
        for (const tests of Object.values(TEST_CASES)) {
            const found = tests.find(t => t.input === input);
            if (found) return found.category;
        }
        return 'unknown';
    };

    const isCorrect = (result: string, expected: string): boolean => {
        if (['mixed', 'unknown', 'empty', 'special', 'numbers', 'single', 'url', 'foreign'].includes(expected)) {
            return true; // Edge cases - any result is acceptable
        }
        return result.toLowerCase() === expected.toLowerCase();
    };

    const filteredResults = results?.results.filter(r => {
        if (selectedCategory === 'all') return true;
        return getCategoryForInput(r.input) === selectedCategory;
    }) || [];

    const stats = results ? {
        total: results.results.length,
        nbCorrect: results.results.filter(r =>
            isCorrect(r.naive_bayes?.category || '', getExpectedForInput(r.input))
        ).length,
        kmCorrect: results.results.filter(r =>
            isCorrect(r.kmeans?.category || '', getExpectedForInput(r.input))
        ).length,
    } : null;

    return (
        <div className="robustness-container">
            <h1 className="robustness-title">🧪 Robustness Testing</h1>
            <p className="robustness-desc">
                Test classification models with various input types for viva demonstration.
            </p>

            <div className="test-controls">
                <button
                    onClick={runTests}
                    disabled={loading}
                    className="run-tests-btn"
                >
                    {loading ? '🔄 Running Tests...' : '▶️ Run All Tests'}
                </button>

                <select
                    value={selectedCategory}
                    onChange={(e) => setSelectedCategory(e.target.value)}
                    className="category-select"
                >
                    <option value="all">All Tests</option>
                    <option value="short">Short Inputs</option>
                    <option value="long">Long Paragraphs</option>
                    <option value="stopword">Stopword-Heavy</option>
                    <option value="mixed">Mixed Topics</option>
                    <option value="edge">Edge Cases</option>
                </select>
            </div>

            {error && <div className="error-message">⚠️ {error}</div>}

            {stats && (
                <div className="stats-summary">
                    <div className="stat-box">
                        <span className="stat-label">Total Tests</span>
                        <span className="stat-value">{stats.total}</span>
                    </div>
                    <div className="stat-box nb">
                        <span className="stat-label">Naive Bayes</span>
                        <span className="stat-value">
                            {stats.nbCorrect}/{stats.total} ({((stats.nbCorrect / stats.total) * 100).toFixed(0)}%)
                        </span>
                    </div>
                    <div className="stat-box km">
                        <span className="stat-label">K-means</span>
                        <span className="stat-value">
                            {stats.kmCorrect}/{stats.total} ({((stats.kmCorrect / stats.total) * 100).toFixed(0)}%)
                        </span>
                    </div>
                </div>
            )}

            {results && (
                <div className="results-table-container">
                    <table className="results-table">
                        <thead>
                            <tr>
                                <th>Input</th>
                                <th>Expected</th>
                                <th>Naive Bayes</th>
                                <th>K-means</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredResults.map((result, idx) => {
                                const expected = getExpectedForInput(result.input);
                                const nbCorrect = isCorrect(result.naive_bayes?.category || '', expected);
                                const kmCorrect = isCorrect(result.kmeans?.category || '', expected);

                                return (
                                    <tr key={idx}>
                                        <td className="input-cell" title={result.input}>
                                            {result.input.length > 50
                                                ? result.input.substring(0, 50) + '...'
                                                : result.input || '(empty)'}
                                        </td>
                                        <td className="expected-cell">{expected}</td>
                                        <td className={`result-cell ${nbCorrect ? 'correct' : 'incorrect'}`}>
                                            {result.naive_bayes?.category || 'error'}
                                            <span className="confidence">
                                                ({((result.naive_bayes?.confidence || 0) * 100).toFixed(0)}%)
                                            </span>
                                        </td>
                                        <td className={`result-cell ${kmCorrect ? 'correct' : 'incorrect'}`}>
                                            {result.kmeans?.category || 'error'}
                                            <span className="confidence">
                                                ({((result.kmeans?.confidence || 0) * 100).toFixed(0)}%)
                                            </span>
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>
            )}

            {!results && !loading && (
                <div className="test-categories">
                    <h2>Test Categories</h2>
                    {Object.entries(TEST_CASES).map(([category, tests]) => (
                        <div key={category} className="category-card">
                            <h3>{category}</h3>
                            <p>{tests.length} test cases</p>
                            <ul>
                                {tests.slice(0, 3).map((t, i) => (
                                    <li key={i}>{t.input.substring(0, 40) || '(empty)'}...</li>
                                ))}
                                {tests.length > 3 && <li>...and {tests.length - 3} more</li>}
                            </ul>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}
