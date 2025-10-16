import React, { useState, useEffect, useRef } from 'react';
import { createRoot } from 'react-dom/client';

function App() {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [ws, setWs] = useState(null);
  const [isConnected, setIsConnected] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [sessionInfo, setSessionInfo] = useState(null);
  const messagesEndRef = useRef(null);
  const currentResponse = useRef('');
  const reconnectTimeout = useRef(null);

  // Connect to WebSocket
  const connectWebSocket = () => {
    const socket = new WebSocket('ws://localhost:3001?session=user1');
    
    socket.onopen = () => {
      console.log('✅ Connected to PolyVibe backend');
      setIsConnected(true);
      if (reconnectTimeout.current) {
        clearTimeout(reconnectTimeout.current);
      }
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
          break;

        case 'chunk':
          currentResponse.current += data.text;
          setMessages(prev => {
            const newMessages = [...prev];
            const lastIdx = newMessages.length - 1;
            if (lastIdx >= 0 && newMessages[lastIdx]?.role === 'assistant') {
              newMessages[lastIdx] = {
                ...newMessages[lastIdx],
                content: currentResponse.current
              };
            }
            return newMessages;
          });
          break;

        case 'done':
          console.log('✅ Response completed');
          setIsLoading(false);
          currentResponse.current = '';
          break;

        case 'error':
          console.error('❌ Error:', data.message);
          alert(`Error: ${data.message}`);
          setIsLoading(false);
          currentResponse.current = '';
          // Remove empty assistant message if error occurred
          setMessages(prev => {
            if (prev[prev.length - 1]?.content === '') {
              return prev.slice(0, -1);
            }
            return prev;
          });
          break;

        case 'stopped':
          console.log('⏹️ Generation stopped');
          setIsLoading(false);
          currentResponse.current = '';
          break;
      }
    };

    socket.onclose = () => {
      console.log('🔌 Disconnected from backend');
      setIsConnected(false);
      // Attempt to reconnect after 3 seconds
      reconnectTimeout.current = setTimeout(() => {
        console.log('🔄 Attempting to reconnect...');
        connectWebSocket();
      }, 3000);
    };

    socket.onerror = (error) => {
      console.error('⚠️ WebSocket error:', error);
    };

    setWs(socket);
  };

  useEffect(() => {
    connectWebSocket();
    return () => {
      if (ws) {
        ws.close();
      }
      if (reconnectTimeout.current) {
        clearTimeout(reconnectTimeout.current);
      }
    };
  }, []);

  // Auto-scroll to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const sendMessage = () => {
    if (!input.trim() || !ws || !isConnected || isLoading) return;

    const userMessage = { 
      role: 'user', 
      content: input,
      timestamp: new Date().toISOString()
    };

    const assistantPlaceholder = { 
      role: 'assistant', 
      content: '',
      timestamp: new Date().toISOString()
    };

    setMessages(prev => [...prev, userMessage, assistantPlaceholder]);
    
    ws.send(JSON.stringify({ 
      type: 'message',
      message: input 
    }));
    
    setInput('');
    setIsLoading(true);
  };

  const stopGeneration = () => {
    if (ws && isLoading) {
      ws.send(JSON.stringify({ type: 'stop' }));
      setIsLoading(false);
    }
  };

  const clearChat = () => {
    if (confirm('Clear all messages?')) {
      setMessages([]);
      currentResponse.current = '';
    }
  };

  return (
    <div className="app">
      {/* Header */}
      <header>
        <div className="header-left">
          <h1>🎵 PolyVibe</h1>
          <span className="subtitle">Web Interface for Qwen Code</span>
        </div>
        <div className="header-right">
          <span className="model-info">
            {sessionInfo?.model || (isConnected ? 'qwen3-coder-plus' : 'Loading...')}
          </span>
          <span className={isConnected ? 'status connected' : 'status disconnected'}>
            {isConnected ? '🟢 Connected' : '🔴 Disconnected'}
          </span>
        </div>
      </header>

      {/* Chat Area */}
      <div className="chat">
        {messages.length === 0 ? (
          <div className="welcome">
            <h2>👋 Welcome to PolyVibe!</h2>
            <p>Your web-based interface for Qwen Code</p>
            <div className="examples">
              <h3>Try asking:</h3>
              <ul>
                <li onClick={() => setInput('Explain how React hooks work')}>
                  "Explain how React hooks work"
                </li>
                <li onClick={() => setInput('Write a Python function to sort a list')}>
                  "Write a Python function to sort a list"
                </li>
                <li onClick={() => setInput("What's the difference between var, let, and const?")}>
                  "What's the difference between var, let, and const?"
                </li>
                <li onClick={() => setInput('Help me debug this code...')}>
                  "Help me debug this code..."
                </li>
              </ul>
            </div>
          </div>
        ) : (
          <>
            {messages.map((msg, i) => (
              <div key={i} className={`message ${msg.role}`}>
                <div className="bubble">
                  <div className="message-content">
                    {msg.content || (msg.role === 'assistant' ? '⌛ Thinking...' : '')}
                  </div>
                </div>
              </div>
            ))}
            <div ref={messagesEndRef} />
          </>
        )}
      </div>

      {/* Input Area */}
      <div className="input-area">
        {messages.length > 0 && (
          <button 
            className="clear-btn"
            onClick={clearChat}
            title="Clear chat"
          >
            🗑️
          </button>
        )}
        <textarea
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
              e.preventDefault();
              sendMessage();
            }
          }}
          placeholder={isConnected ? "Ask Qwen Code anything... (Press Enter to send, Shift+Enter for new line)" : "Connecting to backend..."}
          disabled={!isConnected}
          rows={3}
        />
        <button 
          onClick={isLoading ? stopGeneration : sendMessage}
          disabled={!isConnected || (!input.trim() && !isLoading)}
          className={isLoading ? 'stop-btn' : 'send-btn'}
        >
          {isLoading ? '⏹️ Stop' : '📤 Send'}
        </button>
      </div>
    </div>
  );
}

createRoot(document.getElementById('root')).render(<App />);

