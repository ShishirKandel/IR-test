/**
 * Header Component
 * 
 * Navigation header with project title and links.
 */

import { Link, useLocation } from 'react-router-dom';
import './Header.css';

export default function Header() {
    const location = useLocation();

    return (
        <header className="header">
            <div className="header-container">
                <Link to="/" className="logo">
                    <span className="logo-icon">🔍</span>
                    <span className="logo-text">IR Search Engine</span>
                </Link>

                <nav className="nav">
                    <Link
                        to="/"
                        className={`nav-link ${location.pathname === '/' ? 'active' : ''}`}
                    >
                        Search
                    </Link>
                    <Link
                        to="/classify"
                        className={`nav-link ${location.pathname === '/classify' ? 'active' : ''}`}
                    >
                        Classify
                    </Link>
                    <Link
                        to="/stats"
                        className={`nav-link ${location.pathname === '/stats' ? 'active' : ''}`}
                    >
                        Stats
                    </Link>
                    <Link
                        to="/robustness"
                        className={`nav-link ${location.pathname === '/robustness' ? 'active' : ''}`}
                    >
                        🧪 Tests
                    </Link>
                </nav>
            </div>
        </header>
    );
}
