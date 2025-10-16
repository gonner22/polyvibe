import React, { useState } from 'react';

/**
 * Preview panel component for the workspace
 * Displays code output, results, and provides export functionality
 * 
 * @param {Object} props - Component props
 * @param {string} props.currentOutput - Current output content to display
 * @param {Array} props.codeBlocks - Array of code blocks from messages
 * @param {Function} props.onExport - Handler for export functionality
 */
function PreviewPanel({ currentOutput, codeBlocks = [], onExport }) {
  const [activeTab, setActiveTab] = useState('output');

  /**
   * Extract code blocks from messages
   */
  const extractCodeBlocks = () => {
    return codeBlocks.filter(block => block.type === 'code');
  };

  /**
   * Handle export functionality
   */
  const handleExport = (format) => {
    if (onExport) {
      onExport(currentOutput, format);
    }
  };

  /**
   * Copy content to clipboard
   */
  const copyToClipboard = async (content) => {
    try {
      await navigator.clipboard.writeText(content);
      // Could add a toast notification here
      console.log('Content copied to clipboard');
    } catch (err) {
      console.error('Failed to copy: ', err);
    }
  };

  const extractedCodeBlocks = extractCodeBlocks();

  return (
    <div className="preview-panel">
      <div className="preview-header">
        <div className="preview-tabs">
          <button 
            className={`tab ${activeTab === 'output' ? 'active' : ''}`}
            onClick={() => setActiveTab('output')}
          >
            📄 Output
          </button>
          <button 
            className={`tab ${activeTab === 'code' ? 'active' : ''}`}
            onClick={() => setActiveTab('code')}
          >
            💻 Code
          </button>
          <button 
            className={`tab ${activeTab === 'files' ? 'active' : ''}`}
            onClick={() => setActiveTab('files')}
          >
            📁 Files
          </button>
        </div>
        
        <div className="preview-actions">
          <button 
            className="action-btn copy-btn"
            onClick={() => copyToClipboard(currentOutput)}
            title="Copy Output"
          >
            📋 Copy
          </button>
          <button 
            className="action-btn export-btn"
            onClick={() => handleExport('txt')}
            title="Export as Text"
          >
            📤 Export
          </button>
        </div>
      </div>

      <div className="preview-content">
        {activeTab === 'output' && (
          <div className="output-content">
            {currentOutput ? (
              <pre className="output-text">
                {currentOutput}
              </pre>
            ) : (
              <div className="empty-output">
                <div className="empty-icon">📄</div>
                <h4>No output yet</h4>
                <p>Start a conversation to see code output and results here.</p>
              </div>
            )}
          </div>
        )}

        {activeTab === 'code' && (
          <div className="code-content">
            {extractedCodeBlocks.length > 0 ? (
              <div className="code-blocks">
                {extractedCodeBlocks.map((block, index) => (
                  <div key={index} className="code-block">
                    <div className="code-header">
                      <span className="code-language">
                        {block.language || 'text'}
                      </span>
                      <button 
                        className="copy-code-btn"
                        onClick={() => copyToClipboard(block.content)}
                        title="Copy Code"
                      >
                        📋
                      </button>
                    </div>
                    <pre className="code-content">
                      <code>{block.content}</code>
                    </pre>
                  </div>
                ))}
              </div>
            ) : (
              <div className="empty-code">
                <div className="empty-icon">💻</div>
                <h4>No code blocks yet</h4>
                <p>Ask Qwen Code to generate code to see it here.</p>
              </div>
            )}
          </div>
        )}

        {activeTab === 'files' && (
          <div className="files-content">
            <div className="file-tree">
              <div className="empty-files">
                <div className="empty-icon">📁</div>
                <h4>No files yet</h4>
                <p>Generated files and project structure will appear here.</p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default PreviewPanel;
