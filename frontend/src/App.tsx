/**
 * IR Search Engine - Main Application
 * 
 * ST7071CEM - Intelligent Information Retrieval Assignment
 * Coventry University / Softwarica College
 */

import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Header from './components/Header';
import SearchComponent from './components/SearchComponent';
import DocumentClassification from './components/DocumentClassification';
import IndexStats from './components/IndexStats';
import RobustnessTesting from './components/RobustnessTesting';
import './App.css';

function App() {
  return (
    <BrowserRouter>
      <div className="app">
        <Header />
        <main className="main-content">
          <Routes>
            <Route path="/" element={<SearchComponent />} />
            <Route path="/classify" element={<DocumentClassification />} />
            <Route path="/stats" element={<IndexStats />} />
            <Route path="/robustness" element={<RobustnessTesting />} />
          </Routes>
        </main>
        <footer className="footer">
          <p>
            IR Search Engine • ST7071CEM Assignment •
            <a href="https://pureportal.coventry.ac.uk" target="_blank" rel="noopener noreferrer">
              Coventry University Publications
            </a>
          </p>
        </footer>
      </div>
    </BrowserRouter>
  );
}

export default App;
