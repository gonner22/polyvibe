/**
 * PolyVibe Structured Chat Component
 * 
 * Displays the new structured chat format with improved prompts,
 * tool execution feedback, and completion messages.
 */

import React, { useState, useEffect } from 'react';

/**
 * Structured Chat Component
 * 
 * Renders the structured chat format with:
 * - Original user prompt
 * - Improved prompt with key features, design approach, structure
 * - Tool execution feedback
 * - Completion message
 * 
 * @param {Object} props - Component props
 * @param {Array} props.messages - Chat messages
 * @param {Function} props.onSendMessage - Send message handler
 * @param {boolean} props.isLoading - Loading state
 * @param {boolean} props.isConnected - Connection state
 */
function StructuredChat({ messages, onSendMessage, isLoading, isConnected }) {
  const [structuredPrompts, setStructuredPrompts] = useState(new Map());
  const [toolExecutions, setToolExecutions] = useState(new Map());
  const [completionMessages, setCompletionMessages] = useState(new Map());

  /**
   * Process messages to extract structured data
   */
  useEffect(() => {
    const newStructuredPrompts = new Map();
    const newToolExecutions = new Map();
    const newCompletionMessages = new Map();

    messages.forEach((message, index) => {
      if (message.role === 'user') {
        // Check if next message contains structured prompt
        const nextMessage = messages[index + 1];
        if (nextMessage && nextMessage.structuredPrompt) {
          newStructuredPrompts.set(message.id || index, nextMessage.structuredPrompt);
        }
      } else if (message.role === 'assistant') {
        // Check for tool executions in message content
        if (message.toolExecutions) {
          newToolExecutions.set(message.id || index, message.toolExecutions);
        }
        
        // Check for completion message
        if (message.isCompletion) {
          newCompletionMessages.set(message.id || index, message);
        }
      }
    });

    setStructuredPrompts(newStructuredPrompts);
    setToolExecutions(newToolExecutions);
    setCompletionMessages(newCompletionMessages);
  }, [messages]);

  /**
   * Render original user prompt
   * @param {Object} message - User message
   * @param {number} index - Message index
   */
  const renderUserPrompt = (message, index) => {
    return (
      <div key={`user-${index}`} className="structured-message user-prompt">
        <div className="message-header">
          <div className="message-icon">👤</div>
          <div className="message-title">Your Request</div>
        </div>
        <div className="message-content">
          {message.content}
        </div>
      </div>
    );
  };

  /**
   * Render improved prompt
   * @param {Object} structuredPrompt - Structured prompt data
   * @param {number} index - Message index
   */
  const renderImprovedPrompt = (structuredPrompt, index) => {
    return (
      <div key={`improved-${index}`} className="structured-message improved-prompt">
        <div className="message-header">
          <div className="message-icon">🎯</div>
          <div className="message-title">{structuredPrompt.title}</div>
        </div>
        
        <div className="improved-content">
          <div className="section">
            <h4>Key Features</h4>
            <ul>
              {structuredPrompt.keyFeatures?.map((feature, idx) => (
                <li key={idx}>{feature}</li>
              ))}
            </ul>
          </div>
          
          <div className="section">
            <h4>Design Approach</h4>
            <ul>
              {structuredPrompt.designApproach?.map((approach, idx) => (
                <li key={idx}>{approach}</li>
              ))}
            </ul>
          </div>
          
          <div className="section">
            <h4>Structure</h4>
            <ul>
              {structuredPrompt.structure?.map((item, idx) => (
                <li key={idx}>{item}</li>
              ))}
            </ul>
          </div>
          
          <div className="build-message">
            <strong>Let me build this for you:</strong>
          </div>
        </div>
      </div>
    );
  };

  /**
   * Render tool execution feedback
   * @param {Array} toolExecutions - Tool execution data
   * @param {number} index - Message index
   */
  const renderToolExecutions = (toolExecutions, index) => {
    return (
      <div key={`tools-${index}`} className="structured-message tool-executions">
        <div className="message-header">
          <div className="message-icon">🔧</div>
          <div className="message-title">Building Your Project</div>
        </div>
        
        <div className="tools-content">
          {toolExecutions.map((execution, idx) => (
            <div key={idx} className="tool-execution">
              <div className="tool-header">
                <span className="tool-icon">{getToolIcon(execution.toolName)}</span>
                <span className="tool-name">{execution.toolName}</span>
                <span className={`tool-status ${execution.status}`}>
                  {execution.status === 'executing' && '⏳ Executing...'}
                  {execution.status === 'completed' && '✅ Completed'}
                  {execution.status === 'error' && '❌ Error'}
                </span>
              </div>
              
              {execution.result && (
                <div className="tool-result">
                  <pre>{formatToolResult(execution.result)}</pre>
                </div>
              )}
              
              {execution.error && (
                <div className="tool-error">
                  <pre>{execution.error}</pre>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    );
  };

  /**
   * Render completion message
   * @param {Object} message - Completion message
   * @param {number} index - Message index
   */
  const renderCompletionMessage = (message, index) => {
    return (
      <div key={`completion-${index}`} className="structured-message completion-message">
        <div className="message-header">
          <div className="message-icon">🎉</div>
          <div className="message-title">Project Complete!</div>
        </div>
        <div className="message-content">
          {message.content}
        </div>
      </div>
    );
  };

  /**
   * Get icon for tool type
   * @param {string} toolName - Name of the tool
   * @returns {string} Icon emoji
   */
  const getToolIcon = (toolName) => {
    const icons = {
      'read_file': '📖',
      'write_file': '✍️',
      'list_directory': '📂',
      'grep_search': '🔍',
      'web_fetch': '🌐',
      'run_shell_command': '⚡',
      'default': '🔧'
    };
    return icons[toolName] || icons.default;
  };

  /**
   * Format tool result for display
   * @param {Object} result - Tool result
   * @returns {string} Formatted result
   */
  const formatToolResult = (result) => {
    if (typeof result === 'string') {
      return result;
    }
    
    if (result.success !== false && result.content) {
      return result.content;
    }
    
    return JSON.stringify(result, null, 2);
  };

  /**
   * Render structured messages
   */
  const renderStructuredMessages = () => {
    const structuredMessages = [];
    let messageIndex = 0;

    messages.forEach((message, index) => {
      if (message.role === 'user') {
        // Render user prompt
        structuredMessages.push(renderUserPrompt(message, messageIndex++));
        
        // Check for structured prompt
        const structuredPrompt = structuredPrompts.get(message.id || index);
        if (structuredPrompt) {
          structuredMessages.push(renderImprovedPrompt(structuredPrompt, messageIndex++));
        }
      } else if (message.role === 'assistant') {
        // Check for tool executions
        const toolExecs = toolExecutions.get(message.id || index);
        if (toolExecs) {
          structuredMessages.push(renderToolExecutions(toolExecs, messageIndex++));
        }
        
        // Check for completion message
        const isCompletion = completionMessages.has(message.id || index);
        if (isCompletion) {
          structuredMessages.push(renderCompletionMessage(message, messageIndex++));
        }
      }
    });

    return structuredMessages;
  };

  return (
    <div className="structured-chat">
      {messages.length === 0 ? (
        <div className="empty-chat">
          <div className="empty-icon">💻</div>
          <h4>Ready to build!</h4>
          <p>Describe your project and I'll create it step by step with detailed feedback.</p>
        </div>
      ) : (
        <div className="structured-messages">
          {renderStructuredMessages()}
        </div>
      )}
      
      {isLoading && (
        <div className="loading-indicator">
          <div className="loading-spinner"></div>
          <span>Building your project...</span>
        </div>
      )}
    </div>
  );
}

export default StructuredChat;

