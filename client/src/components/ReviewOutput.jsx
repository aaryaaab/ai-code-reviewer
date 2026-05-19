import React from 'react';
import ReactMarkdown from 'react-markdown';
import { Bug, Lightbulb, Zap, Code2, Copy, CheckCircle } from 'lucide-react';

const ReviewOutput = ({ review, loading, error }) => {
  const [copied, setCopied] = React.useState(false);

  const handleCopy = () => {
    if (review?.improvedCode) {
      navigator.clipboard.writeText(review.improvedCode);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  if (loading) {
    return (
      <div className="empty-state">
        <div className="spinner" style={{ animation: 'spin 1s linear infinite' }}>
          <Zap size={32} color="#58a6ff" />
        </div>
        <p>Analyzing code architecture...</p>
        <style>{`
          @keyframes spin { 100% { transform: rotate(360deg); } }
        `}</style>
      </div>
    );
  }

  if (error) {
    return (
      <div className="output-content">
        <div className="section" style={{ borderColor: 'var(--accent-red)' }}>
          <div className="section-title bugs">
            <Bug size={18} /> Error
          </div>
          <div className="section-body" style={{ color: 'var(--accent-red)' }}>
            {error}
          </div>
        </div>
      </div>
    );
  }

  if (!review) {
    return (
      <div className="empty-state">
        <Code2 size={48} />
        <p>Awaiting code submission for review.</p>
      </div>
    );
  }

  return (
    <div className="output-content">
      {/* Bugs Section */}
      {review.bugs && review.bugs.length > 0 && (
        <div className="section">
          <div className="section-title bugs">
            <Bug size={18} /> Bugs & Errors
          </div>
          <div className="section-body">
            <ul className="section-list">
              {review.bugs.map((bug, index) => (
                <li key={index}>{bug}</li>
              ))}
            </ul>
          </div>
        </div>
      )}

      {/* Suggestions Section */}
      {review.suggestions && review.suggestions.length > 0 && (
        <div className="section">
          <div className="section-title suggestions">
            <Lightbulb size={18} /> Improvements
          </div>
          <div className="section-body">
            <ul className="section-list">
              {review.suggestions.map((suggestion, index) => (
                <li key={index}>{suggestion}</li>
              ))}
            </ul>
          </div>
        </div>
      )}

      {/* Optimizations Section */}
      {review.optimizations && review.optimizations.length > 0 && (
        <div className="section">
          <div className="section-title optimizations">
            <Zap size={18} /> Optimizations
          </div>
          <div className="section-body">
            <ul className="section-list">
              {review.optimizations.map((opt, index) => (
                <li key={index}>{opt}</li>
              ))}
            </ul>
          </div>
        </div>
      )}

      {/* Improved Code Section */}
      {review.improvedCode && (
        <div className="section">
          <div className="section-title code">
            <Code2 size={18} /> Improved Code
          </div>
          <div className="improved-code-block">
             <button className="copy-btn" onClick={handleCopy} title="Copy Code">
               {copied ? (
                 <span style={{ display: 'flex', alignItems: 'center', gap: '4px', color: 'var(--accent-green)' }}>
                   <CheckCircle size={16} /> <span>Copied!</span>
                 </span>
               ) : (
                 <Copy size={16} />
               )}
             </button>
             <pre style={{ 
               margin: 0, 
               padding: '1.5rem 1rem 1rem 1rem', 
               backgroundColor: 'var(--bg-color)', 
               overflowX: 'auto',
               whiteSpace: 'pre-wrap',
               fontSize: '14px',
               fontFamily: 'monospace'
             }}>
               <code>{review.improvedCode}</code>
             </pre>
          </div>
        </div>
      )}
    </div>
  );
};

export default ReviewOutput;
