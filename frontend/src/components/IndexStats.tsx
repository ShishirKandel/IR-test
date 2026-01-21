/**
 * Index Stats Component
 * 
 * Displays inverted index statistics and sample entries.
 */

import { useState, useEffect } from 'react';
import { getIndexStats, getCrawlerStatus } from '../services/api';
import type { IndexStats, CrawlerStatus } from '../types';
import './IndexStats.css';

export default function IndexStatsComponent() {
    const [stats, setStats] = useState<IndexStats | null>(null);
    const [crawlerStatus, setCrawlerStatus] = useState<CrawlerStatus | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        loadData();
    }, []);

    const loadData = async () => {
        setLoading(true);
        setError(null);
        try {
            const [statsData, crawlerData] = await Promise.all([
                getIndexStats(),
                getCrawlerStatus(),
            ]);
            setStats(statsData);
            setCrawlerStatus(crawlerData);
        } catch (err) {
            console.error('Failed to load stats:', err);
            setError('Failed to load statistics. Make sure the backend is running.');
        } finally {
            setLoading(false);
        }
    };

    if (loading) {
        return (
            <div className="stats-container">
                <div className="loading">Loading statistics...</div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="stats-container">
                <div className="error-message">⚠️ {error}</div>
                <button onClick={loadData} className="retry-button">Retry</button>
            </div>
        );
    }

    return (
        <div className="stats-container">
            <h1 className="stats-title">Index Statistics</h1>

            <div className="stats-grid">
                <div className="stat-card">
                    <span className="stat-icon">📄</span>
                    <span className="stat-value">{stats?.total_documents || 0}</span>
                    <span className="stat-label">Total Documents</span>
                </div>
                <div className="stat-card">
                    <span className="stat-icon">🔤</span>
                    <span className="stat-value">{stats?.unique_terms || 0}</span>
                    <span className="stat-label">Unique Terms</span>
                </div>
                <div className="stat-card">
                    <span className="stat-icon">📊</span>
                    <span className="stat-value">{stats?.total_terms || 0}</span>
                    <span className="stat-label">Index Entries</span>
                </div>
                <div className="stat-card">
                    <span className="stat-icon">📏</span>
                    <span className="stat-value">{stats?.avg_document_length?.toFixed(1) || 0}</span>
                    <span className="stat-label">Avg. Doc Length</span>
                </div>
            </div>

            {crawlerStatus && (
                <div className="crawler-section">
                    <h2>Crawler Status</h2>
                    <div className="crawler-info">
                        <div className="crawler-detail">
                            <span className="detail-label">Status:</span>
                            <span className={`status-badge ${crawlerStatus.is_running ? 'running' : 'idle'}`}>
                                {crawlerStatus.is_running ? '🔄 Running' : '✓ Idle'}
                            </span>
                        </div>
                        <div className="crawler-detail">
                            <span className="detail-label">Total Crawls:</span>
                            <span>{crawlerStatus.total_crawls}</span>
                        </div>
                        <div className="crawler-detail">
                            <span className="detail-label">Total Publications:</span>
                            <span>{crawlerStatus.total_publications}</span>
                        </div>
                        <div className="crawler-detail">
                            <span className="detail-label">Schedule:</span>
                            <span>{crawlerStatus.schedule_info}</span>
                        </div>
                        {crawlerStatus.last_crawl && (
                            <div className="crawler-detail">
                                <span className="detail-label">Last Crawl:</span>
                                <span>{new Date(crawlerStatus.last_crawl.crawl_time).toLocaleString()}</span>
                            </div>
                        )}
                    </div>
                </div>
            )}

            <button onClick={loadData} className="refresh-button">
                🔄 Refresh Stats
            </button>
        </div>
    );
}
