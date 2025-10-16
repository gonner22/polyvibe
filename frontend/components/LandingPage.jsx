import React, { useState } from 'react';
import Header from './Header';

/**
 * Landing page component for PolyVibe
 * Provides the main entry point with hero section and input area
 * 
 * @param {Object} props - Component props
 * @param {Function} props.onStartSession - Handler to start a new coding session
 * @param {Array} props.recentSessions - Array of recent session objects
 * @param {Function} props.onLoadSession - Handler to load an existing session
 * @param {Function} props.onNavigate - Navigation handler for logo click
 */
function LandingPage({ onStartSession, recentSessions = [], onLoadSession, onNavigate }) {
  const [input, setInput] = useState('');

  // Predefined coding categories for inspiration
  const codingCategories = [
    'Debug Code',
    'Write Functions', 
    'Explain Concepts',
    'Code Review',
    'Algorithm Design',
    'Database Queries',
    'API Integration',
    'Testing'
  ];

  // Example prompts for quick start
  const examplePrompts = [
    'Help me debug this Python function...',
    'Write a React component for user authentication',
    'Explain how async/await works in JavaScript',
    'Create a SQL query to find duplicate records',
    'Design a REST API endpoint for user management',
    'Write unit tests for this function...'
  ];

  /**
   * Handle form submission to start a new session
   */
  const handleSubmit = (e) => {
    e.preventDefault();
    if (input.trim()) {
      onStartSession(input.trim());
    }
  };

  /**
   * Handle clicking on example prompts
   */
  const handleExampleClick = (prompt) => {
    setInput(prompt);
  };

  /**
   * Handle category selection
   */
  const handleCategoryClick = (category) => {
    setInput(`Help me with ${category.toLowerCase()}`);
  };

  return (
    <div className="app">
      <Header 
        sessionInfo={null} 
        isConnected={false} 
        onNavigate={onNavigate}
        showModel={false}
      />
      
      <main className="landing-main">
        <div className="hero-section">
          <div className="hero-content">
            <h1 className="hero-title">What would you code today?</h1>
            <p className="hero-subtitle">
              Describe your coding task below or get inspired by our categories
            </p>
            
            <form className="hero-form" onSubmit={handleSubmit}>
              <div className="input-container">
                <textarea
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder="Describe the coding task you want help with..."
                  className="hero-input"
                  rows="3"
                />
                <button 
                  type="submit" 
                  className="hero-submit-btn"
                  disabled={!input.trim()}
                >
                  <span>Start Coding</span>
                  <span>→</span>
                </button>
              </div>
            </form>

            <div className="categories-section">
              <h3>Categories to get started</h3>
              <div className="categories-grid">
                {codingCategories.map((category, index) => (
                  <button
                    key={index}
                    className="category-pill"
                    onClick={() => handleCategoryClick(category)}
                  >
                    {category}
                  </button>
                ))}
              </div>
            </div>

            <div className="examples-section">
              <h3>Example prompts</h3>
              <div className="examples-grid">
                {examplePrompts.map((prompt, index) => (
                  <button
                    key={index}
                    className="example-prompt"
                    onClick={() => handleExampleClick(prompt)}
                  >
                    {prompt}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {recentSessions.length > 0 && (
          <div className="recent-sessions">
            <h2>Recent Sessions</h2>
            <div className="sessions-grid">
              {recentSessions.map((session, index) => (
                <div 
                  key={index} 
                  className="session-card"
                  onClick={() => onLoadSession && onLoadSession(session.id)}
                >
                  <div className="session-icon">
                    <span>💻</span>
                  </div>
                  <div className="session-content">
                    <h4>{session.title || 'Coding Session'}</h4>
                    <p>{session.description || 'Previous coding session'}</p>
                    <span className="session-time">
                      {session.lastUpdated || 'Recently'}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

export default LandingPage;
