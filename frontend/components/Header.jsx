import React from 'react';

/**
 * Header component for PolyVibe application
 * Displays logo, model information, and connection status
 * 
 * @param {Object} props - Component props
 * @param {Object} props.sessionInfo - Session information containing model and authType
 * @param {boolean} props.isConnected - WebSocket connection status
 * @param {Function} props.onNavigate - Navigation handler for logo click
 * @param {boolean} props.showModel - Whether to show model information
 */
function Header({ sessionInfo, isConnected, onNavigate, showModel = true }) {
  return (
    <header>
      <div className="header-left">
        <div className="logo" onClick={() => onNavigate && onNavigate('/')}>
          <div className="logo-icon">
            <span>🎵</span>
          </div>
          <div>
            <h1>PolyVibe</h1>
            <span className="subtitle">Web Interface for Qwen Code</span>
          </div>
        </div>
      </div>
      
      <div className="header-right">
        {showModel && sessionInfo && (
          <span className="model-info">
            {sessionInfo.model || 'qwen3-coder-plus'}
          </span>
        )}
        {showModel && (
          <span className={isConnected ? 'status connected' : 'status disconnected'}>
            {isConnected ? '🟢 Connected' : '🔴 Disconnected'}
          </span>
        )}
      </div>
    </header>
  );
}

export default Header;
