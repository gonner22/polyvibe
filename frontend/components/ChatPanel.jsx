import React, { useState, useRef, useEffect } from 'react';

/**
 * Chat panel component for the workspace
 * Handles message display, input, and chat functionality
 * 
 * @param {Object} props - Component props
 * @param {Array} props.messages - Array of chat messages
 * @param {Function} props.onSendMessage - Handler for sending messages
 * @param {boolean} props.isLoading - Loading state for message input
 * @param {boolean} props.isConnected - WebSocket connection status
 * @param {Function} props.onClearChat - Handler for clearing chat history
 */
function ChatPanel({ messages, onSendMessage, isLoading, isConnected, onClearChat }) {
  const [input, setInput] = useState('');
  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);

  // Auto-scroll to bottom when new messages arrive
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // Focus input when component mounts
  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  /**
   * Handle form submission
   */
  const handleSubmit = (e) => {
    e.preventDefault();
    if (input.trim() && !isLoading && isConnected) {
      onSendMessage(input.trim());
      setInput('');
    }
  };

  /**
   * Handle keyboard shortcuts
   */
  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit(e);
    }
  };

  /**
   * Handle visual edit button click
   */
  const handleVisualEdit = () => {
    // Placeholder for visual editing functionality
    console.log('Visual edit clicked');
  };

  /**
   * Handle discuss button click
   */
  const handleDiscuss = () => {
    // Placeholder for discussion functionality
    console.log('Discuss clicked');
  };

  return (
    <div className="chat-panel">
      <div className="chat-header">
        <h3>Chat with Qwen Code</h3>
        <div className="chat-actions">
          <button 
            className="action-btn visual-edit-btn"
            onClick={handleVisualEdit}
            title="Visual Edit Mode"
          >
            🎨 Visual Edit
          </button>
          <button 
            className="action-btn discuss-btn"
            onClick={handleDiscuss}
            title="Discussion Mode"
          >
            💬 Discuss
          </button>
          <button 
            className="action-btn clear-btn"
            onClick={onClearChat}
            title="Clear Chat"
          >
            🗑️ Clear
          </button>
        </div>
      </div>

      <div className="messages-container">
        {messages.length === 0 ? (
          <div className="empty-chat">
            <div className="empty-icon">💻</div>
            <h4>Ready to code!</h4>
            <p>Start a conversation with Qwen Code to get help with your coding tasks.</p>
          </div>
        ) : (
          <div className="messages-list">
            {messages.map((message, index) => (
              <div key={index} className={`message ${message.role}`}>
                <div className="bubble">
                  <div className="message-content">
                    {message.content || (message.role === 'assistant' ? 'Thinking...' : '')}
                  </div>
                </div>
              </div>
            ))}
            <div ref={messagesEndRef} />
          </div>
        )}
      </div>

      <div className="chat-input-area">
        <form onSubmit={handleSubmit} className="input-form">
          <textarea
            ref={inputRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Ask Qwen Code anything..."
            className="chat-input"
            disabled={!isConnected || isLoading}
            rows="2"
          />
          <div className="input-actions">
            <button 
              type="submit"
              className="send-btn"
              disabled={!input.trim() || !isConnected || isLoading}
            >
              {isLoading ? '⏹️ Stop' : '📤 Send'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default ChatPanel;
