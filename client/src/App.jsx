import React, { useState } from 'react';
import CodeEditor from './components/CodeEditor';
import ReviewOutput from './components/ReviewOutput';
import { reviewCode } from './services/api';
import './App.css';
import { Code2, Play } from 'lucide-react';

function App() {
  const [code, setCode] = useState('// Write or paste your code here...\n\nfunction example() {\n  console.log("Hello, World!");\n}\n');
  const [language, setLanguage] = useState('javascript');
  const [review, setReview] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const submitReview = async () => {
    if (!code || code.trim() === '' || code.startsWith('// Write or paste your code here')) {
      setError('Please provide valid code to review.');
      return;
    }
    
    setLoading(true);
    setError('');
    setReview(null);

    try {
      const result = await reviewCode(code, language);
      setReview(result);
    } catch (err) {
      setError(err.message || 'An error occurred during code review.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="app-container">
      <header className="header">
        <h1>
          <Code2 size={24} color="var(--accent-blue)" />
          AI Code Reviewer
        </h1>
        <div className="header-controls">
          <select 
            value={language} 
            onChange={(e) => setLanguage(e.target.value)}
            className="select-language"
          >
            <option value="javascript">JavaScript</option>
            <option value="python">Python</option>
            <option value="java">Java</option>
            <option value="cpp">C++</option>
          </select>
          <button 
            className="btn-primary" 
            onClick={submitReview} 
            disabled={loading}
          >
            {loading ? 'Reviewing...' : <>Review Code <Play size={16} /></>}
          </button>
        </div>
      </header>

      <main className="main-content">
        <div className="editor-pane">
          <div className="pane-header">Code Editor</div>
          <div className="editor-wrapper">
            <CodeEditor code={code} setCode={setCode} language={language} />
          </div>
        </div>
        <div className="output-pane">
          <div className="pane-header">Review Output</div>
          <div className="output-wrapper">
            <ReviewOutput review={review} loading={loading} error={error} />
          </div>
        </div>
      </main>
    </div>
  );
}

export default App;
