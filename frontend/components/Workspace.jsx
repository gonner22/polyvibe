import React, { useState, useEffect, useRef } from 'react';
import Header from './Header';
import ChatPanel from './ChatPanel';
import PreviewPanel from './PreviewPanel';
import FilesPanel from './FilesPanel';
import ToolExecutor from './ToolExecutor';
import StructuredChat from './StructuredChat';

/**
 * Workspace component - Main split-view interface
 * Manages chat sessions and displays results in preview panel
 * 
 * @param {Object} props - Component props
 * @param {Function} props.onBackToLanding - Handler to return to landing page
 * @param {string} props.initialPrompt - Initial prompt from landing page
 */
function Workspace({ onBackToLanding, initialPrompt }) {
  const [messages, setMessages] = useState([]);
  const [ws, setWs] = useState(null);
  const [isConnected, setIsConnected] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [sessionInfo, setSessionInfo] = useState(null);
  const [currentOutput, setCurrentOutput] = useState('');
  const [currentProject, setCurrentProject] = useState(null);
  const [selectedFile, setSelectedFile] = useState(null);
  const currentResponse = useRef('');

  /**
   * Send message through WebSocket
   */
  const sendMessage = (socket, message) => {
    console.log('📤 Attempting to send message:', message);
    console.log('📊 WebSocket state:', { socket: !!socket, isConnected, isLoading });
    
    if (!socket) {
      console.log('❌ Cannot send message - no socket connection');
      return;
    }
    
    if (isLoading) {
      console.log('❌ Cannot send message - already loading');
      return;
    }

    console.log('✅ Sending message to WebSocket');
    
    const userMessage = {
      role: 'user',
      content: message,
      timestamp: new Date().toISOString()
    };
    
    const assistantPlaceholder = {
      role: 'assistant',
      content: '',
      timestamp: new Date().toISOString()
    };
    
    setMessages(prev => [...prev, userMessage, assistantPlaceholder]);
    
    socket.send(JSON.stringify({ type: 'message', message }));
    setIsLoading(true);
    currentResponse.current = '';
    setCurrentOutput('');
  };

  // Initialize WebSocket connection
  useEffect(() => {
    const socket = new WebSocket('ws://localhost:3001?session=user1');
    
    socket.onopen = () => {
      console.log('✅ WebSocket connected');
      setIsConnected(true);
    };

    socket.onmessage = (event) => {
      const data = JSON.parse(event.data);
      
      switch (data.type) {
        case 'ready':
          console.log('✅ Session ready:', data);
          setSessionInfo({
            authType: data.authType,
            model: data.model || 'qwen3-coder-plus'
          });
          
          // Send initial prompt if provided
          if (initialPrompt) {
            console.log('🚀 Initial prompt detected:', initialPrompt);
            setTimeout(() => {
              console.log('⏰ Sending initial prompt after timeout');
              sendMessage(socket, initialPrompt);
            }, 1000);
          } else {
            console.log('ℹ️ No initial prompt provided');
          }
          break;

        case 'chunk':
          console.log('📝 Received chunk:', data.text);
          currentResponse.current += data.text;
          setCurrentOutput(currentResponse.current);
          setMessages(prev => {
            const newMessages = [...prev];
            const lastIdx = newMessages.length - 1;
            if (lastIdx >= 0 && newMessages[lastIdx]?.role === 'assistant') {
              newMessages[lastIdx] = {
                ...newMessages[lastIdx],
                content: currentResponse.current
              };
            }
            console.log('💬 Updated messages:', newMessages);
            return newMessages;
          });
          break;

        case 'structured-response':
          console.log('📋 Received structured response:', data.prompt);
          // Handle structured prompt response
          setMessages(prev => {
            const newMessages = [...prev];
            const lastIdx = newMessages.length - 1;
            if (lastIdx >= 0 && newMessages[lastIdx]?.role === 'assistant') {
              newMessages[lastIdx] = {
                ...newMessages[lastIdx],
                structuredPrompt: data.prompt,
                content: `Generated structured prompt for: ${data.prompt.title}`
              };
            }
            return newMessages;
          });
          break;

        case 'tool-result':
          console.log('🔧 Tool result received:', data.toolName);
          // Handle tool execution result
          setMessages(prev => {
            const newMessages = [...prev];
            const lastIdx = newMessages.length - 1;
            if (lastIdx >= 0 && newMessages[lastIdx]?.role === 'assistant') {
              if (!newMessages[lastIdx].toolExecutions) {
                newMessages[lastIdx].toolExecutions = [];
              }
              newMessages[lastIdx].toolExecutions.push({
                toolName: data.toolName,
                result: data.result,
                status: 'completed',
                timestamp: Date.now()
              });
            }
            return newMessages;
          });
          break;

        case 'tool-error':
          console.error('❌ Tool error received:', data.toolName, data.error);
          // Handle tool execution error
          setMessages(prev => {
            const newMessages = [...prev];
            const lastIdx = newMessages.length - 1;
            if (lastIdx >= 0 && newMessages[lastIdx]?.role === 'assistant') {
              if (!newMessages[lastIdx].toolExecutions) {
                newMessages[lastIdx].toolExecutions = [];
              }
              newMessages[lastIdx].toolExecutions.push({
                toolName: data.toolName,
                error: data.error,
                status: 'error',
                timestamp: Date.now()
              });
            }
            return newMessages;
          });
          break;

        case 'project-created':
          console.log('📁 Project created:', data.project);
          setCurrentProject(data.project);
          break;

        case 'file-created':
          console.log('📄 File created:', data.file);
          // Files panel will automatically update via polling
          break;

        case 'done':
          console.log('✅ Response completed');
          setIsLoading(false);
          currentResponse.current = '';
          
          // Check if this is a completion message
          setMessages(prev => {
            const newMessages = [...prev];
            const lastIdx = newMessages.length - 1;
            if (lastIdx >= 0 && newMessages[lastIdx]?.role === 'assistant') {
              newMessages[lastIdx] = {
                ...newMessages[lastIdx],
                isCompletion: true
              };
            }
            return newMessages;
          });
          break;

        case 'error':
          console.error('❌ WebSocket error:', data.message);
          setIsLoading(false);
          currentResponse.current = '';
          // Could show error toast here
          break;
      }
    };

    socket.onclose = () => {
      console.log('🔌 WebSocket disconnected');
      setIsConnected(false);
      setSessionInfo(null);
    };

    setWs(socket);
    return () => socket.close();
  }, [initialPrompt]);

  /**
   * Send message wrapper for ChatPanel
   */
  const handleSendMessage = (message) => {
    sendMessage(ws, message);
  };

  /**
   * Send structured prompt request
   */
  const handleSendStructuredPrompt = (message) => {
    if (!ws) return;
    
    const structuredRequest = {
      type: 'structured-prompt',
      message: message
    };
    
    ws.send(JSON.stringify(structuredRequest));
    
    // Add user message to chat
    const userMessage = {
      role: 'user',
      content: message,
      timestamp: new Date().toISOString()
    };
    
    const assistantPlaceholder = {
      role: 'assistant',
      content: '',
      timestamp: new Date().toISOString()
    };
    
    setMessages(prev => [...prev, userMessage, assistantPlaceholder]);
    setIsLoading(true);
  };

  /**
   * Clear chat history
   */
  const clearChat = () => {
    setMessages([]);
    setCurrentOutput('');
    currentResponse.current = '';
  };

  /**
   * Handle export functionality
   */
  const handleExport = (content, format) => {
    const blob = new Blob([content], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `polyvibe-output.${format}`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  /**
   * Extract code blocks from messages
   */
  const extractCodeBlocks = () => {
    const codeBlocks = [];
    messages.forEach(msg => {
      if (msg.content) {
        // Simple regex to find code blocks (```language\ncode\n```)
        const codeRegex = /```(\w+)?\n([\s\S]*?)```/g;
        let match;
        while ((match = codeRegex.exec(msg.content)) !== null) {
          codeBlocks.push({
            type: 'code',
            language: match[1] || 'text',
            content: match[2].trim()
          });
        }
      }
    });
    return codeBlocks;
  };

  return (
    <div className="workspace">
      <Header 
        sessionInfo={sessionInfo} 
        isConnected={isConnected}
        onNavigate={onBackToLanding}
      />
      
      <div className="workspace-content">
        <div className="workspace-panels">
          <div className="chat-panel-container">
            <ChatPanel
              messages={messages}
              onSendMessage={handleSendMessage}
              isLoading={isLoading}
              isConnected={isConnected}
              onClearChat={clearChat}
            />
          </div>
          
          <div className="files-panel-container">
            <FilesPanel
              project={currentProject}
              onFileSelect={setSelectedFile}
            />
          </div>
          
          <div className="preview-panel-container">
            <PreviewPanel
              currentOutput={currentOutput}
              codeBlocks={extractCodeBlocks()}
              onExport={handleExport}
              selectedFile={selectedFile}
            />
          </div>
        </div>
        
        {/* Tool Executor - Hidden component for tool management */}
        <ToolExecutor
          socket={ws}
          onToolResult={(toolName, result, success) => {
            console.log(`Tool ${toolName} completed:`, success);
          }}
          onToolError={(toolName, error, success) => {
            console.error(`Tool ${toolName} failed:`, error);
          }}
        />
      </div>
    </div>
  );
}

export default Workspace;
