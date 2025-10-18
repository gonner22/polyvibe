/**
 * PolyVibe Files Panel Component
 * 
 * Displays the file tree of the generated project
 * with file navigation and preview capabilities.
 */

import React, { useState, useEffect } from 'react';

/**
 * Files Panel Component
 * 
 * Shows all files created by the AI in an organized tree view
 * 
 * @param {Object} props - Component props
 * @param {Object} props.project - Current project information
 * @param {Function} props.onFileSelect - Handler for file selection
 */
function FilesPanel({ project, onFileSelect }) {
  const [files, setFiles] = useState([]);
  const [selectedFile, setSelectedFile] = useState(null);
  const [isLoading, setIsLoading] = useState(false);

  /**
   * Fetch project files from backend
   */
  const fetchFiles = async () => {
    if (!project) return;
    
    try {
      setIsLoading(true);
      const response = await fetch('http://localhost:3001/api/project/files');
      const data = await response.json();
      
      setFiles(data.files || []);
    } catch (error) {
      console.error('Failed to fetch project files:', error);
    } finally {
      setIsLoading(false);
    }
  };

  /**
   * Fetch files when project changes
   */
  useEffect(() => {
    fetchFiles();
    
    // Poll for file updates every 2 seconds
    const interval = setInterval(fetchFiles, 2000);
    return () => clearInterval(interval);
  }, [project]);

  /**
   * Handle file click
   */
  const handleFileClick = (file) => {
    setSelectedFile(file);
    if (onFileSelect) {
      onFileSelect(file);
    }
  };

  /**
   * Get file icon based on extension
   */
  const getFileIcon = (fileName) => {
    const ext = fileName.split('.').pop().toLowerCase();
    const icons = {
      'html': '📄',
      'css': '🎨',
      'js': '⚡',
      'json': '📋',
      'md': '📝',
      'jsx': '⚛️',
      'ts': '📘',
      'tsx': '⚛️',
      'py': '🐍',
      'default': '📄'
    };
    return icons[ext] || icons.default;
  };

  /**
   * Format file size
   */
  const formatSize = (bytes) => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  return (
    <div className="files-panel">
      <div className="files-header">
        <div className="header-title">
          <span className="icon">📁</span>
          <h3>Project Files</h3>
        </div>
        {project && (
          <div className="project-info">
            <span className="project-name">{project.name}</span>
            <span className="file-count">{files.length} files</span>
          </div>
        )}
      </div>

      <div className="files-content">
        {isLoading && files.length === 0 ? (
          <div className="files-loading">
            <div className="spinner"></div>
            <p>Loading files...</p>
          </div>
        ) : files.length === 0 ? (
          <div className="files-empty">
            <div className="empty-icon">📂</div>
            <p>No files created yet</p>
            <span>Files will appear here as the AI creates them</span>
          </div>
        ) : (
          <div className="files-tree">
            {files.map((file, index) => (
              <div
                key={index}
                className={`file-item ${selectedFile === file ? 'selected' : ''}`}
                onClick={() => handleFileClick(file)}
              >
                <div className="file-icon">{getFileIcon(file.name)}</div>
                <div className="file-info">
                  <div className="file-name">{file.name}</div>
                  <div className="file-meta">
                    <span className="file-size">{formatSize(file.size)}</span>
                    {file.path && file.path !== file.name && (
                      <span className="file-path">{file.path}</span>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {project && (
        <div className="files-footer">
          <button 
            className="refresh-btn"
            onClick={fetchFiles}
            disabled={isLoading}
          >
            🔄 Refresh
          </button>
        </div>
      )}
    </div>
  );
}

export default FilesPanel;

