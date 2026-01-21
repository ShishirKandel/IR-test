/**
 * Search Component
 * 
 * Main search interface with input, results display, and pagination.
 */

import { useState, useEffect, useCallback } from 'react';
import { searchPublications } from '../services/api';
import type { Publication, SearchResponse } from '../types';
import PublicationCard from './PublicationCard';
import './SearchComponent.css';

export default function SearchComponent() {
    const [query, setQuery] = useState('');
    const [results, setResults] = useState<Publication[]>([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [searchInfo, setSearchInfo] = useState<{
        total: number;
        time: number;
        query: string;
    } | null>(null);

    const handleSearch = useCallback(async () => {
        if (!query.trim()) {
            setError('Please enter a search query');
            return;
        }

        setLoading(true);
        setError(null);

        try {
            const response: SearchResponse = await searchPublications(query, 1, 20);
            setResults(response.results);
            setSearchInfo({
                total: response.total,
                time: response.search_time_ms,
                query: response.query,
            });
        } catch (err) {
            console.error('Search error:', err);
            setError('Search failed. Make sure the backend server is running.');
            setResults([]);
        } finally {
            setLoading(false);
        }
    }, [query]);

    // Keyboard shortcut: Ctrl+K or / to focus search
    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            if ((e.ctrlKey && e.key === 'k') || (e.key === '/' && document.activeElement?.tagName !== 'INPUT')) {
                e.preventDefault();
                document.getElementById('search-input')?.focus();
            }
            if (e.key === 'Enter' && document.activeElement?.id === 'search-input') {
                handleSearch();
            }
        };

        document.addEventListener('keydown', handleKeyDown);
        return () => document.removeEventListener('keydown', handleKeyDown);
    }, [handleSearch]);

    return (
        <div className="search-container">
            <div className="search-header">
                <h1 className="search-title">Coventry University Publications</h1>
                <p className="search-subtitle">
                    Search academic publications using TF-IDF powered search engine
                </p>
            </div>

            <div className="search-box">
                <div className="search-input-wrapper">
                    <span className="search-icon">🔍</span>
                    <input
                        id="search-input"
                        type="text"
                        className="search-input"
                        placeholder="Search publications... (Ctrl+K)"
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                        onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                    />
                    {query && (
                        <button
                            className="clear-button"
                            onClick={() => { setQuery(''); setResults([]); setSearchInfo(null); }}
                        >
                            ✕
                        </button>
                    )}
                </div>
                <button
                    className="search-button"
                    onClick={handleSearch}
                    disabled={loading}
                >
                    {loading ? 'Searching...' : 'Search'}
                </button>
            </div>

            {error && (
                <div className="error-message">
                    ⚠️ {error}
                </div>
            )}

            {searchInfo && (
                <div className="search-info">
                    Found <strong>{searchInfo.total}</strong> results for "{searchInfo.query}"
                    in <strong>{searchInfo.time.toFixed(2)}ms</strong>
                </div>
            )}

            {loading && (
                <div className="loading-container">
                    <div className="loading-spinner"></div>
                    <p>Searching publications...</p>
                </div>
            )}

            {!loading && results.length > 0 && (
                <div className="results-container">
                    {results.map((pub) => (
                        <PublicationCard key={pub.id} publication={pub} />
                    ))}
                </div>
            )}

            {!loading && searchInfo && results.length === 0 && (
                <div className="no-results">
                    <p>No publications found for "{searchInfo.query}"</p>
                    <p className="no-results-hint">Try different keywords or check spelling</p>
                </div>
            )}
        </div>
    );
}
