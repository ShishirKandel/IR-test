/**
 * Publication Card Component
 * 
 * Displays a single publication result with title, authors, abstract, and metadata.
 */

import type { Publication } from '../types';
import './PublicationCard.css';

interface PublicationCardProps {
    publication: Publication;
}

export default function PublicationCard({ publication }: PublicationCardProps) {
    const truncateAbstract = (text: string, maxLength: number = 200) => {
        if (text.length <= maxLength) return text;
        return text.substring(0, maxLength).trim() + '...';
    };

    return (
        <div className="publication-card">
            <div className="publication-header">
                <h3 className="publication-title">
                    {publication.link ? (
                        <a href={publication.link} target="_blank" rel="noopener noreferrer">
                            {publication.title}
                        </a>
                    ) : (
                        publication.title
                    )}
                </h3>
                {publication.relevance_score !== undefined && (
                    <div className="relevance-badge">
                        <span className="relevance-label">Score:</span>
                        <span className="relevance-value">{publication.relevance_score.toFixed(3)}</span>
                    </div>
                )}
            </div>

            <div className="publication-authors">
                {publication.authors.map((author, index) => (
                    <span key={author.id} className="author">
                        {author.profile_url ? (
                            <a href={author.profile_url} target="_blank" rel="noopener noreferrer">
                                {author.name}
                            </a>
                        ) : (
                            author.name
                        )}
                        {index < publication.authors.length - 1 && ', '}
                    </span>
                ))}
            </div>

            {publication.abstract && (
                <p className="publication-abstract">
                    {truncateAbstract(publication.abstract)}
                </p>
            )}

            <div className="publication-meta">
                {publication.published_date && (
                    <span className="meta-item">
                        📅 {publication.published_date}
                    </span>
                )}
                {publication.link && (
                    <a
                        href={publication.link}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="meta-link"
                    >
                        View Publication →
                    </a>
                )}
            </div>
        </div>
    );
}
