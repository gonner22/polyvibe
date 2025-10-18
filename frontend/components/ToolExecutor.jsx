/**
 * PolyVibe Tool Executor Component
 * 
 * Handles tool execution requests and displays results
 * in a structured format within the chat interface.
 */

import React, { useState, useEffect } from 'react';

/**
 * Tool Executor Component
 * 
 * Manages tool execution lifecycle and displays results
 * 
 * @param {Object} props - Component props
 * @param {WebSocket} props.socket - WebSocket connection
 * @param {Function} props.onToolResult - Callback for tool results
 * @param {Function} props.onToolError - Callback for tool errors
 */
function ToolExecutor({ socket, onToolResult, onToolError }) {
  const [executingTools, setExecutingTools] = useState(new Set());
  const [toolResults, setToolResults] = useState(new Map());

  useEffect(() => {
    if (!socket) return;

    // Handle tool execution results
    const handleToolResult = (data) => {
      const { toolName, result, success } = data;
      
      setExecutingTools(prev => {
        const newSet = new Set(prev);
        newSet.delete(toolName);
        return newSet;
      });

      setToolResults(prev => {
        const newMap = new Map(prev);
        newMap.set(toolName, { result, success, timestamp: Date.now() });
        return newMap;
      });

      if (onToolResult) {
        onToolResult(toolName, result, success);
      }
    };

    // Handle tool execution errors
    const handleToolError = (data) => {
      const { toolName, error, success } = data;
      
      setExecutingTools(prev => {
        const newSet = new Set(prev);
        newSet.delete(toolName);
        return newSet;
      });

      setToolResults(prev => {
        const newMap = new Map(prev);
        newMap.set(toolName, { error, success, timestamp: Date.now() });
        return newMap;
      });

      if (onToolError) {
        onToolError(toolName, error, success);
      }
    };

    // Add event listeners
    socket.addEventListener('message', (event) => {
      const data = JSON.parse(event.data);
      
      if (data.type === 'tool-result') {
        handleToolResult(data);
      } else if (data.type === 'tool-error') {
        handleToolError(data);
      }
    });

    // Cleanup
    return () => {
      // Event listeners are automatically cleaned up when component unmounts
    };
  }, [socket, onToolResult, onToolError]);

  /**
   * Execute a tool
   * @param {string} toolName - Name of the tool to execute
   * @param {Object} params - Tool parameters
   * @param {Object} options - Execution options
   */
  const executeTool = (toolName, params, options = {}) => {
    if (!socket || executingTools.has(toolName)) {
      return;
    }

    // Add to executing tools
    setExecutingTools(prev => new Set(prev).add(toolName));

    // Send tool request
    const toolRequest = {
      type: 'tool-request',
      toolRequest: {
        toolName,
        params,
        useCache: options.useCache !== false
      }
    };

    socket.send(JSON.stringify(toolRequest));
  };

  /**
   * Get tool execution status
   * @param {string} toolName - Name of the tool
   * @returns {string} Status: 'executing', 'completed', 'error', 'idle'
   */
  const getToolStatus = (toolName) => {
    if (executingTools.has(toolName)) {
      return 'executing';
    }
    
    const result = toolResults.get(toolName);
    if (result) {
      return result.success ? 'completed' : 'error';
    }
    
    return 'idle';
  };

  /**
   * Get tool result
   * @param {string} toolName - Name of the tool
   * @returns {Object|null} Tool result or null
   */
  const getToolResult = (toolName) => {
    return toolResults.get(toolName) || null;
  };

  /**
   * Clear tool result
   * @param {string} toolName - Name of the tool
   */
  const clearToolResult = (toolName) => {
    setToolResults(prev => {
      const newMap = new Map(prev);
      newMap.delete(toolName);
      return newMap;
    });
  };

  /**
   * Clear all tool results
   */
  const clearAllResults = () => {
    setToolResults(new Map());
  };

  // Expose methods for parent component
  useEffect(() => {
    if (window.toolExecutor) {
      window.toolExecutor = {
        executeTool,
        getToolStatus,
        getToolResult,
        clearToolResult,
        clearAllResults,
        isExecuting: (toolName) => executingTools.has(toolName),
        hasResults: () => toolResults.size > 0
      };
    }
  }, [executingTools, toolResults]);

  return null; // This component doesn't render anything
}

export default ToolExecutor;

