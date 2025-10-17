import React, { useState } from 'react';

/**
 * Preview panel component for the workspace
 * Displays live preview, code output, and provides export functionality
 * 
 * @param {Object} props - Component props
 * @param {string} props.currentOutput - Current output content to display
 * @param {Array} props.codeBlocks - Array of code blocks from messages
 * @param {Function} props.onExport - Handler for export functionality
 * @param {Object} props.selectedFile - Currently selected file from FilesPanel
 */
function PreviewPanel({ currentOutput, codeBlocks = [], onExport, selectedFile }) {
  const [activeTab, setActiveTab] = useState('preview');
  const [projectFiles, setProjectFiles] = useState([]);
  const [previewUrl, setPreviewUrl] = useState(null);

  /**
   * Fetch project files and build preview URL
   */
  const fetchProjectFiles = async () => {
    try {
      const response = await fetch('http://localhost:3001/api/project/files');
      const data = await response.json();
      
      if (data.files && data.files.length > 0) {
        setProjectFiles(data.files);
        
        // Find HTML file for preview
        const htmlFile = data.files.find(f => 
          f.name.endsWith('.html') || f.name === 'index.html'
        );
        
        if (htmlFile && data.project) {
          // Build preview URL
          const url = `http://localhost:3001/preview/${data.project.id}/${htmlFile.name}`;
          setPreviewUrl(url);
        }
      }
    } catch (error) {
      console.error('Failed to fetch project files:', error);
    }
  };

  /**
   * Poll for file updates
   */
  React.useEffect(() => {
    fetchProjectFiles();
    const interval = setInterval(fetchProjectFiles, 3000);
    return () => clearInterval(interval);
  }, []);

  /**
   * Update preview when selectedFile changes
   */
  React.useEffect(() => {
    if (selectedFile && selectedFile.name.endsWith('.html')) {
      fetchProjectFiles();
    }
  }, [selectedFile]);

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
            className={`tab ${activeTab === 'preview' ? 'active' : ''}`}
            onClick={() => setActiveTab('preview')}
          >
            🖼️ Preview
          </button>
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
        {activeTab === 'preview' && (
          <div className="preview-iframe-container">
            {previewUrl ? (
              <>
                <div className="preview-info">
                  <span className="preview-label">Live Preview</span>
                  <button 
                    className="open-new-tab-btn"
                    onClick={() => window.open(previewUrl, '_blank')}
                  >
                    🔗 Open in New Tab
                  </button>
                </div>
                <iframe
                  src={previewUrl}
                  className="preview-iframe"
                  title="Project Preview"
                  sandbox="allow-scripts allow-same-origin allow-forms"
                />
              </>
            ) : (
              <div className="empty-preview">
                <div className="empty-icon">🖼️</div>
                <h4>No preview available</h4>
                <p>The live preview will appear here once HTML files are created.</p>
              </div>
            )}
          </div>
        )}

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

      </div>
    </div>
  );
}

export default PreviewPanel;
