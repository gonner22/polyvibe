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
import { toolService } from './services/toolService.js';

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
    sessions: sessions.size,
    toolsReady: toolService.isReady()
  });
});

// Tools information endpoint
app.get('/tools', (req, res) => {
  try {
    if (!toolService.isReady()) {
      return res.status(503).json({
        error: 'Tool service not ready',
        status: 'initializing'
      });
    }

    const statistics = toolService.getStatistics();
    const allTools = toolService.toolRegistry.getAllTools();
    
    res.json({
      status: 'ready',
      statistics,
      tools: allTools.map(tool => ({
        name: tool.name,
        displayName: tool.displayName,
        category: tool.category,
        description: tool.description
      }))
    });
  } catch (error) {
    res.status(500).json({
      error: 'Failed to get tools information',
      message: error.message
    });
  }
});

// Tool execution endpoint (for testing)
app.post('/tools/execute', async (req, res) => {
  try {
    if (!toolService.isReady()) {
      return res.status(503).json({
        error: 'Tool service not ready'
      });
    }

    const { toolName, params } = req.body;
    
    if (!toolName) {
      return res.status(400).json({
        error: 'toolName is required'
      });
    }

    const result = await toolService.executeTool(
      toolName,
      params || {},
      { basePath: process.cwd() }
    );

    res.json({
      success: true,
      toolName,
      result
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message || 'Tool execution failed'
    });
  }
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
        model: process.env.QWEN_MODEL || process.env.OPENAI_MODEL || 'qwen-turbo',
        usageStatisticsEnabled: false,
        authType: authType,
        approvalMode: 'yolo',  // Auto-approve tools for web mode
        interactive: false,
        // Note: We let Qwen use its tools but handle them gracefully in web mode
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
      const parsedData = JSON.parse(data.toString());
      const { type, message, toolRequest } = parsedData;
      
      if (type === 'stop') {
        // Handle stop request
        ws.send(JSON.stringify({ type: 'stopped' }));
        return;
      }

      // Handle tool execution request
      if (type === 'tool-request' && toolRequest) {
        try {
          console.log(`🔧 Tool request: ${toolRequest.toolName}`, toolRequest.params);
          
          const result = await toolService.executeTool(
            toolRequest.toolName,
            toolRequest.params,
            { sessionId, basePath: process.cwd() },
            { useCache: toolRequest.useCache !== false }
          );
          
          ws.send(JSON.stringify({
            type: 'tool-result',
            toolName: toolRequest.toolName,
            result,
            success: true
          }));
          
          console.log(`✅ Tool executed successfully: ${toolRequest.toolName}`);
          return;
          
        } catch (error) {
          console.error(`❌ Tool execution failed: ${toolRequest.toolName}`, error);
          
          ws.send(JSON.stringify({
            type: 'tool-error',
            toolName: toolRequest.toolName,
            error: error.message || 'Tool execution failed',
            success: false
          }));
          return;
        }
      }

      // Handle structured prompt request
      if (type === 'structured-prompt' && message) {
        try {
          console.log(`📋 Processing structured prompt: ${message.substring(0, 50)}...`);
          
          const structuredPrompt = toolService.processPrompt(message);
          
          ws.send(JSON.stringify({
            type: 'structured-response',
            prompt: structuredPrompt,
            success: true
          }));
          
          console.log(`✅ Structured prompt generated: ${structuredPrompt.title}`);
          return;
          
        } catch (error) {
          console.error(`❌ Failed to process structured prompt:`, error);
          
          ws.send(JSON.stringify({
            type: 'structured-error',
            error: error.message || 'Failed to process prompt',
            success: false
          }));
          return;
        }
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
      
      // Create structured prompt that encourages file creation
      const enhancedMessage = `${message}

Please follow this approach:
1. Analyze the request and create a brief plan
2. Create all necessary files using the write_file tool
3. For web projects, include HTML, CSS, and JavaScript files
4. Provide a summary of what was created

Important: Actually CREATE the files, don't just show the code. Use the available tools to write files to disk.`;
      
      // Send streaming response
      const stream = await chat.sendMessageStream(
        { message: enhancedMessage },
        sessionId
      );
      
      for await (const chunk of stream) {
        // Extract text from the response chunk
        // Handle the { type: "chunk", value: {...} } structure
        let text = '';
        
        const data = chunk.value || chunk;
        
        // Log chunk structure for debugging
        console.log('📦 Chunk type:', chunk.type, 'has value:', !!chunk.value);
        
        // Check for tool calls
        if (data.toolCalls || data.tool_calls || chunk.type === 'toolCall') {
          const toolCalls = data.toolCalls || data.tool_calls || [data];
          console.log('🔧 Tool calls detected:', toolCalls);
          
          // Notify frontend about tool execution
          for (const toolCall of toolCalls) {
            const toolName = toolCall.function?.name || toolCall.name;
            const toolArgs = toolCall.function?.arguments || toolCall.arguments;
            
            console.log(`🔧 Executing tool: ${toolName}`);
            
            ws.send(JSON.stringify({
              type: 'tool-executing',
              toolName,
              args: toolArgs
            }));
          }
          continue;
        }
        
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

// Initialize tool service
async function initializeServer() {
  try {
    console.log('🔧 Initializing server components...');
    
    // Initialize tool service
    await toolService.initialize();
    
    console.log('✅ All server components initialized successfully');
  } catch (error) {
    console.error('❌ Failed to initialize server components:', error);
    process.exit(1);
  }
}

const PORT = process.env.PORT || 3001;

// Start server after initialization
initializeServer().then(() => {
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
║   Tools System: ✅ Ready                              ║
║                                                       ║
╚═══════════════════════════════════════════════════════╝
    `);
  });
});

// Graceful shutdown
process.on('SIGTERM', async () => {
  console.log('🛑 SIGTERM received, shutting down gracefully...');
  
  try {
    // Shutdown tool service
    await toolService.shutdown();
  } catch (error) {
    console.error('Error shutting down tool service:', error);
  }
  
  server.close(() => {
    console.log('✅ Server closed');
    process.exit(0);
  });
});

