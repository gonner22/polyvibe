import express from 'express';
import { WebSocketServer } from 'ws';
import cors from 'cors';
import http from 'http';
import { config } from 'dotenv';
import {
  Config,
  GeminiClient,
  createContentGenerator,
  createContentGeneratorConfig,
  AuthType,
} from '@qwen-code/qwen-code-core';

config();

const app = express();
const server = http.createServer(app);
const wss = new WebSocketServer({ server });

app.use(cors());
app.use(express.json());

// In-memory session storage
const sessions = new Map();

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({ 
    status: 'ok',
    timestamp: new Date().toISOString(),
    sessions: sessions.size
  });
});

// Get available models
app.get('/api/models', (req, res) => {
  res.json({
    models: [
      { id: 'qwen-coder-7b', name: 'Qwen Coder 7B', provider: 'qwen' },
      { id: 'qwen3-coder-plus', name: 'Qwen3 Coder Plus', provider: 'qwen' },
      { id: 'gpt-4o', name: 'GPT-4o', provider: 'openai' },
      { id: 'gpt-4o-mini', name: 'GPT-4o Mini', provider: 'openai' },
    ]
  });
});

// WebSocket handler for real-time chat
wss.on('connection', async (ws, req) => {
  const url = new URL(req.url, `http://${req.headers.host}`);
  const sessionId = url.searchParams.get('session') || 'default';
  
  console.log(`📡 WebSocket connected: ${sessionId}`);

  // Initialize session if it doesn't exist
  if (!sessions.has(sessionId)) {
    try {
      console.log('🔧 Initializing Qwen Code session...');
      
      // Determine auth type
      const authType = process.env.OPENAI_API_KEY 
        ? AuthType.USE_OPENAI 
        : AuthType.QWEN_OAUTH;
      
      const qwenConfig = new Config({
        sessionId: sessionId,
        targetDir: process.cwd(),
        cwd: process.cwd(),
        debugMode: false,
        model: process.env.OPENAI_MODEL || 'qwen-coder-turbo-latest',
        usageStatisticsEnabled: false,
        authType: authType,
        approvalMode: 'yolo',  // Auto-approve tools but for web we'll handle differently
        interactive: false,
      });

      // Initialize config (sets up tool registry)
      await qwenConfig.initialize();

      const contentGenConfig = createContentGeneratorConfig(qwenConfig, authType);
      
      // Configure API credentials if using OpenAI
      if (process.env.OPENAI_API_KEY) {
        contentGenConfig.apiKey = process.env.OPENAI_API_KEY;
      }
      if (process.env.OPENAI_BASE_URL) {
        contentGenConfig.baseURL = process.env.OPENAI_BASE_URL;
      }

      const contentGenerator = await createContentGenerator(
        contentGenConfig,
        qwenConfig
      );

      const client = new GeminiClient(qwenConfig);
      
      // Initialize the client with content generator
      await client.initialize(contentGenConfig);
      
      // Start the chat session
      await client.startChat();
      
      sessions.set(sessionId, client);

      console.log(`✅ Session initialized: ${sessionId} (${authType})`);
      ws.send(JSON.stringify({ 
        type: 'ready', 
        sessionId,
        authType,
        model: qwenConfig.getModel()
      }));
    } catch (error) {
      console.error('❌ Error initializing session:', error);
      ws.send(JSON.stringify({ 
        type: 'error', 
        message: `Failed to initialize: ${error.message}` 
      }));
      return;
    }
  } else {
    ws.send(JSON.stringify({ 
      type: 'ready', 
      sessionId,
      message: 'Session already exists'
    }));
  }

  // Handle incoming messages
  ws.on('message', async (data) => {
    try {
      const { type, message } = JSON.parse(data.toString());
      
      if (type === 'stop') {
        // Handle stop request
        ws.send(JSON.stringify({ type: 'stopped' }));
        return;
      }

      const client = sessions.get(sessionId);
      
      if (!client) {
        ws.send(JSON.stringify({ 
          type: 'error', 
          message: 'Session not found. Please refresh the page.' 
        }));
        return;
      }

      console.log(`💬 Message from ${sessionId}: ${message.substring(0, 50)}...`);

      const chat = client.getChat();
      
      // Send streaming response
      const stream = await chat.sendMessageStream(
        { message: message },
        sessionId
      );
      
      for await (const chunk of stream) {
        // Extract text from the response chunk
        // Handle the { type: "chunk", value: {...} } structure
        let text = '';
        
        const data = chunk.value || chunk;
        
        // Log chunk structure for debugging
        console.log('📦 Chunk type:', chunk.type, 'has value:', !!chunk.value);
        
        if (typeof data === 'string') {
          text = data;
        } else if (data.text) {
          text = data.text;
        } else if (data.delta?.text) {
          text = data.delta.text;
        } else if (data.choices?.[0]?.delta?.content) {
          text = data.choices[0].delta.content;
        } else if (data.candidates?.[0]?.content?.parts?.[0]?.text) {
          text = data.candidates[0].content.parts[0].text;
        }
        
        if (text) {
          console.log('📤 Sending chunk to client:', text.substring(0, 50));
          ws.send(JSON.stringify({ type: 'chunk', text }));
        } else {
          console.log('⚠️ No text extracted from chunk');
        }
      }
      
      ws.send(JSON.stringify({ type: 'done' }));
      console.log(`✅ Response completed for ${sessionId}`);
    } catch (error) {
      console.error('❌ Error processing message:', error);
      ws.send(JSON.stringify({ 
        type: 'error', 
        message: error.message || 'An error occurred processing your message'
      }));
    }
  });

  ws.on('close', () => {
    console.log(`🔌 WebSocket disconnected: ${sessionId}`);
    // Note: We keep the session alive for reconnection
    // In production, you'd want to add session timeout logic
  });

  ws.on('error', (error) => {
    console.error(`⚠️ WebSocket error for ${sessionId}:`, error);
  });
});

const PORT = process.env.PORT || 3001;
server.listen(PORT, () => {
  console.log(`
╔═══════════════════════════════════════════════════════╗
║                                                       ║
║   🚀 PolyVibe Backend Server                         ║
║                                                       ║
║   HTTP Server:  http://localhost:${PORT}                ║
║   WebSocket:    ws://localhost:${PORT}                  ║
║                                                       ║
║   Status:       ✅ Running                            ║
║   Auth Mode:    ${process.env.OPENAI_API_KEY ? 'OpenAI Compatible' : 'Qwen OAuth (Free)'}           ║
║                                                       ║
╚═══════════════════════════════════════════════════════╝
  `);
});

// Graceful shutdown
process.on('SIGTERM', () => {
  console.log('🛑 SIGTERM received, shutting down gracefully...');
  server.close(() => {
    console.log('✅ Server closed');
    process.exit(0);
  });
});

