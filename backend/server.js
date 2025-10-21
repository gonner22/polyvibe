import express from 'express';
import { WebSocketServer } from 'ws';
import cors from 'cors';
import http from 'http';
import path from 'path';
import { exec } from 'child_process';
import { promises as fs } from 'fs';
import { config } from 'dotenv';
import archiver from 'archiver';
import {
  Config,
  GeminiClient,
  createContentGenerator,
  createContentGeneratorConfig,
  AuthType,
  GeminiEventType,
  executeToolCall,
} from '@qwen-code/qwen-code-core';
import { toolService } from './services/toolService.js';
import { projectService } from './services/projectService.js';
import { PromptEnhancer } from './services/promptEnhancer.js';

config();

const app = express();
const server = http.createServer(app);
const wss = new WebSocketServer({ server });

// Initialize prompt enhancer globally
const promptEnhancer = new PromptEnhancer();

// Map tool executions to user-friendly progress steps
function getProgressStep(toolName, args) {
  const fileName = args?.file_path?.split('/').pop() || '';
  const fileType = fileName.split('.').pop()?.toUpperCase() || '';
  const baseName = fileName.replace(/\.[^/.]+$/, ''); // Remove extension
  
  const stepMap = {
    'write_file': (() => {
      switch(fileType) {
        case 'HTML': 
          if (fileName === 'index.html') return 'Build main HTML structure';
          return `Create ${baseName} page`;
        case 'CSS': 
          if (fileName === 'styles.css' || fileName === 'style.css') return 'Design visual styling and layout';
          return `Style ${baseName} component`;
        case 'JS': 
          if (fileName === 'script.js' || fileName === 'main.js') return 'Implement core functionality';
          return `Add ${baseName} logic`;
        case 'JSON': return `Configure ${baseName} settings`;
        case 'MD': return `Document ${baseName}`;
        case 'TXT': return `Add ${baseName} content`;
        default: return `Create ${fileName}`;
      }
    })(),
    'search_replace': `Refine ${fileName}`,
    'edit': `Enhance ${fileName}`,
    'create_directory': `Organize ${args?.path || 'project'} structure`,
    'run_terminal_cmd': 'Verify and test application',
    'todo_write': null // Don't show planning steps
  };
  
  return stepMap[toolName] || null; // Return null to skip certain tools
}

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

// Get current project files
app.get('/api/project/files', async (req, res) => {
  try {
    const currentProject = projectService.getCurrentProject();
    
    if (!currentProject) {
      return res.json({
        files: [],
        project: null
      });
    }

    res.json({
      files: currentProject.files || [],
      project: {
        id: currentProject.id,
        name: currentProject.name,
        path: currentProject.fullName,
        type: currentProject.metadata.type,
        status: currentProject.metadata.status
      }
    });
  } catch (error) {
    res.status(500).json({
      error: 'Failed to get project files',
      message: error.message
    });
  }
});

// Get all projects
app.get('/api/projects', async (req, res) => {
  try {
    const projects = await projectService.listProjects();
    res.json({ projects });
  } catch (error) {
    res.status(500).json({
      error: 'Failed to list projects',
      message: error.message
    });
  }
});

// Serve calculator website
app.use('/calculator', express.static(path.join(process.cwd(), 'calculator-website')));

// Serve calculator index page
app.get('/calculator', (req, res) => {
  res.sendFile(path.join(process.cwd(), 'calculator-website', 'index.html'));
});

/**
 * Analyze dev server error and suggest fixes
 * @param {string} errorOutput - Error output from dev server
 * @param {string} projectPath - Project path
 * @returns {Object|null} Fix suggestion or null if no fix available
 */
function analyzeDevServerError(errorOutput, projectPath) {
  const lowerError = errorOutput.toLowerCase();
  
  // ESLint: Variable not defined (React-scripts)
  if (lowerError.includes('is not defined') && lowerError.includes('no-undef')) {
    const varMatch = errorOutput.match(/'([^']+)'\s+is not defined\s+no-undef/i);
    if (varMatch) {
      return {
        type: 'undefined-variable',
        variable: varMatch[1],
        fix: 'ai-fix-required',
        message: `Variable '${varMatch[1]}' is not defined - needs AI correction`
      };
    }
  }
  
  // Missing dependency
  if (lowerError.includes('cannot find module') || lowerError.includes('module not found')) {
    const moduleMatch = errorOutput.match(/Cannot find module ['"]([^'"]+)['"]/i) ||
                       errorOutput.match(/Module not found.*['"]([^'"]+)['"]/i);
    if (moduleMatch) {
      return {
        type: 'missing-dependency',
        module: moduleMatch[1],
        fix: `npm install ${moduleMatch[1]}`,
        message: `Missing dependency: ${moduleMatch[1]}`
      };
    }
  }
  
  // React imports without extension
  if (lowerError.includes('failed to resolve import') || lowerError.includes("can't resolve")) {
    const importMatch = errorOutput.match(/['"]\.\/([^'"]+)['"]/);
    if (importMatch && !importMatch[1].includes('.')) {
      return {
        type: 'missing-extension',
        file: importMatch[1],
        fix: 'add-jsx-extension',
        message: `Import missing .jsx/.js extension: ${importMatch[1]}`
      };
    }
  }
  
  // Port already in use
  if (lowerError.includes('eaddrinuse') || lowerError.includes('port') && lowerError.includes('already in use')) {
    return {
      type: 'port-in-use',
      fix: 'kill-port',
      message: 'Port already in use, will retry'
    };
  }
  
  return null;
}

/**
 * Apply automatic fix for dev server error
 * @param {Object} fix - Fix object from analyzeDevServerError
 * @param {string} projectPath - Project path
 * @returns {Promise<boolean>} Success status
 */
async function applyDevServerFix(fix, projectPath) {
  console.log(`🔧 Applying fix: ${fix.message}`);
  
  try {
    switch (fix.type) {
      case 'missing-dependency':
        console.log(`📦 Installing ${fix.module}...`);
        return new Promise((resolve) => {
          exec(`cd "${projectPath}" && ${fix.fix}`, (error, stdout, stderr) => {
            if (error) {
              console.error(`❌ Failed to install ${fix.module}:`, error.message);
              resolve(false);
            } else {
              console.log(`✅ Installed ${fix.module}`);
              resolve(true);
            }
          });
        });
      
      case 'port-in-use':
        // Already handled by kill logic, just return true
        return true;
      
      case 'missing-extension':
        console.log(`⚠️ Extension fix needed but requires code analysis - skipping`);
        return false;
      
      default:
        return false;
    }
  } catch (error) {
    console.error(`❌ Error applying fix:`, error);
    return false;
  }
}

/**
 * Helper function to start dev server for a project with auto-fix
 * @param {string} projectId - Short project ID
 * @param {string} projectPath - Full project path
 * @param {WebSocket} ws - Optional WebSocket to send notifications
 * @param {number} attempt - Current attempt number (for retry logic)
 * @returns {Promise<Object>} Dev server URL and port
 */
async function startDevServerForProject(projectId, projectPath, ws = null, attempt = 1) {
  const MAX_ATTEMPTS = 3;
  // Generate unique port based on project ID
  const devServerPort = 8000 + parseInt(projectId.slice(-3), 36) % 1000;
  const devServerUrl = `http://localhost:${devServerPort}`;
  
  // Kill any existing dev server for this project/port
  exec(`pkill -f "port ${devServerPort}"`, (error) => {
    // Ignore error if no process found
  });

  // Detect which bundler to use (react-scripts, Vite, or Parcel)
  const packageJsonPath = path.join(projectPath, 'package.json');
  let startCommand = `npx vite --host --port ${devServerPort}`;
  
  try {
    const packageJson = JSON.parse(await fs.readFile(packageJsonPath, 'utf8'));
    const allDeps = {
      ...packageJson.dependencies,
      ...packageJson.devDependencies
    };
    
    if (allDeps['react-scripts']) {
      // Use Create React App / react-scripts
      startCommand = `PORT=${devServerPort} npm start`;
    } else if (allDeps.parcel || allDeps['@parcel/core']) {
      // Use Parcel
      startCommand = `npx parcel index.html --port ${devServerPort}`;
    }
    // else default to Vite
  } catch (error) {
    // Default to Vite if can't read package.json
  }

  // For react-scripts projects, ensure .env exists for iframe compatibility
  if (startCommand.includes('react-scripts')) {
    const envPath = path.join(projectPath, '.env');
    const envExists = await fs.access(envPath).then(() => true).catch(() => false);
    
    if (!envExists) {
      console.log('📝 Creating .env for react-scripts iframe compatibility');
      const envContent = `# Auto-generated by PolyVibe
DANGEROUSLY_DISABLE_HOST_CHECK=true
SKIP_PREFLIGHT_CHECK=true
BROWSER=none
`;
      await fs.writeFile(envPath, envContent);
      console.log('✅ .env created before starting dev server');
    } else {
      console.log('✅ .env already exists');
    }
  }

  console.log(`🚀 Starting dev server for ${projectId} (attempt ${attempt}/${MAX_ATTEMPTS}): ${startCommand}`);

  // Capture stderr for error analysis
  let errorOutput = '';
  let hasError = false;
  
  // Start new dev server
  const devServerProcess = exec(`cd "${projectPath}" && ${startCommand}`, (error, stdout, stderr) => {
    if (error) {
      console.error(`❌ Dev server error: ${error.message}`);
      hasError = true;
      errorOutput = stderr || stdout || error.message;
    }
  });
  
  // Capture stderr in real-time
  if (devServerProcess.stderr) {
    devServerProcess.stderr.on('data', (data) => {
      errorOutput += data.toString();
      // Check for critical errors early
      const lowerData = data.toString().toLowerCase();
      if (lowerData.includes('error') || lowerData.includes('failed')) {
        hasError = true;
      }
    });
  }
  
  // Capture stdout (React compilation errors appear here)
  if (devServerProcess.stdout) {
    devServerProcess.stdout.on('data', (data) => {
      const output = data.toString();
      errorOutput += output;
      const lowerData = output.toLowerCase();
      
      // React-scripts shows compilation errors in stdout
      if (lowerData.includes('compiled with problems') || 
          lowerData.includes('failed to compile') ||
          (lowerData.includes('error') && lowerData.includes('eslint'))) {
        hasError = true;
        console.log('⚠️ React compilation error detected in stdout');
      }
    });
  }

  // Wait for dev server to actually be ready (check if it responds)
  const waitForServer = async (url, maxAttempts = 30, delayMs = 1000) => {
    for (let i = 0; i < maxAttempts; i++) {
      try {
        const response = await fetch(url);
        if (response.ok || response.status === 404) {
          console.log(`✅ Dev server ready at ${url} (attempt ${i + 1})`);
          return true;
        }
      } catch (error) {
        // Server not ready yet, wait and retry
      }
      await new Promise(resolve => setTimeout(resolve, delayMs));
    }
    return false;
  };

  // Wait for server to be ready
  const isReady = await waitForServer(devServerUrl);
  
  if (isReady) {
    // Additional wait for React compilation (react-scripts takes time to compile)
    if (startCommand.includes('react-scripts')) {
      console.log('⏳ Waiting for React compilation...');
      await new Promise(resolve => setTimeout(resolve, 5000)); // Wait 5 more seconds
      
      // Check if compilation errors occurred
      if (hasError && errorOutput) {
        console.log('⚠️ Compilation errors detected after server start');
        
        // Try to auto-fix if possible
        if (attempt < MAX_ATTEMPTS) {
          const fix = analyzeDevServerError(errorOutput, projectPath);
          
          if (fix && fix.type === 'undefined-variable') {
            console.log(`🔧 Detected undefined variable error: ${fix.variable}`);
            console.log('⚠️ This requires AI code correction - notifying user');
            
            // Kill the server with errors
            try {
              devServerProcess.kill();
            } catch (e) {
              // Process might already be dead
            }
            
            // Notify user about the error (cannot auto-fix code logic errors)
            if (ws) {
              ws.send(JSON.stringify({
                type: 'dev-server-compilation-error',
                projectId,
                error: fix.message,
                details: errorOutput.substring(0, 500) // Send first 500 chars
              }));
            }
            
            // Don't retry for code logic errors - AI would regenerate same code
            throw new Error(`Compilation error: ${fix.message}`);
          } else if (fix) {
            // Other fixable errors - continue to retry logic below
            hasError = true; // Ensure we go to error handling
          }
        }
      } else {
        console.log('✅ React app compiled successfully');
      }
    }
    
    // Only send dev-server-ready if no compilation errors
    if (!hasError) {
    // Notify via WebSocket if provided
    if (ws) {
      console.log(`📡 Sending dev-server-ready via WebSocket for ${projectId}:`, devServerUrl);
      const message = JSON.stringify({
        type: 'dev-server-ready',
        projectId,
        devServerUrl,
        port: devServerPort
      });
      console.log(`📡 WebSocket state:`, ws.readyState, '(1 = OPEN)');
      ws.send(message);
      console.log(`✅ dev-server-ready message sent`);
    } else {
      console.warn('⚠️ No WebSocket provided, cannot notify frontend');
    }
    
    return { 
      success: true, 
      devServerUrl,
      port: devServerPort
    };
    } // End of if (!hasError)
  } // End of if (isReady)
  
  // Server didn't start within timeout
  console.error(`❌ Dev server failed to start on attempt ${attempt}`);
  
  // Try to auto-fix and retry
  if (hasError && errorOutput && attempt < MAX_ATTEMPTS) {
    console.log('🔍 Analyzing error output for auto-fix...');
    const fix = analyzeDevServerError(errorOutput, projectPath);
    
    if (fix) {
      console.log(`💡 Found potential fix: ${fix.message}`);
      
      // Notify user we're attempting a fix
      if (ws) {
        ws.send(JSON.stringify({
          type: 'dev-server-fixing',
          projectId,
          message: `Attempting to fix: ${fix.message}`,
          attempt,
          maxAttempts: MAX_ATTEMPTS
        }));
      }
      
      // Apply the fix
      const fixApplied = await applyDevServerFix(fix, projectPath);
      
      if (fixApplied) {
        console.log(`✅ Fix applied, retrying... (attempt ${attempt + 1}/${MAX_ATTEMPTS})`);
        
        // Kill the failed process
        try {
          devServerProcess.kill();
        } catch (e) {
          // Process might already be dead
        }
        
        // Wait a bit before retrying
        await new Promise(resolve => setTimeout(resolve, 2000));
        
        // Retry with incremented attempt
        return startDevServerForProject(projectId, projectPath, ws, attempt + 1);
      } else {
        console.error(`❌ Failed to apply fix, giving up`);
      }
    } else {
      console.log('⚠️ No automatic fix available for this error');
    }
  }
  
  // Final failure - kill server and notify
  try {
    devServerProcess.kill();
  } catch (e) {
    // Process might already be dead
  }
  
  if (ws) {
    ws.send(JSON.stringify({
      type: 'dev-server-failed',
      projectId,
      error: 'Failed to start dev server after ' + attempt + ' attempts',
      details: errorOutput ? errorOutput.substring(0, 500) : 'No error details available'
    }));
  }
  
  throw new Error('Dev server failed to start within timeout period');
}

// Get index.html location for a project
app.get('/api/project/:projectId/index-location', async (req, res) => {
  try {
    const { projectId } = req.params;
    const indexInfo = await projectService.findIndexHtml(projectId);
    
    if (indexInfo) {
      res.json({ 
        success: true, 
        path: indexInfo.path,
        needsDevServer: indexInfo.needsDevServer 
      });
    } else {
      res.json({ success: false, message: 'No index.html found' });
    }
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Start development server for a project
app.post('/api/project/:projectId/start-dev-server', async (req, res) => {
  try {
    const { projectId } = req.params;
    const project = await projectService.getProject(projectId);
    
    if (!project) {
      return res.status(404).json({ success: false, message: 'Project not found' });
    }

    // Use helper function to start dev server
    const result = await startDevServerForProject(projectId, project.path);
    res.json(result);

  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Serve project files for preview
app.get('/preview/:projectId/:fileName(*)', async (req, res) => {
  try {
    const { projectId, fileName } = req.params;
    
    const content = await projectService.readProjectFile(projectId, fileName);
    
    // Set appropriate content type
    const ext = path.extname(fileName).toLowerCase();
    const contentTypes = {
      '.html': 'text/html',
      '.css': 'text/css',
      '.js': 'application/javascript',
      '.json': 'application/json',
      '.txt': 'text/plain'
    };
    
    res.setHeader('Content-Type', contentTypes[ext] || 'text/plain');
    res.send(content);
  } catch (error) {
    res.status(404).send(`File not found: ${error.message}`);
  }
});

// Export project as ZIP
app.get('/api/project/:projectId/export', async (req, res) => {
  try {
    const { projectId } = req.params;
    const project = await projectService.getProject(projectId);
    
    if (!project) {
      return res.status(404).json({ success: false, message: 'Project not found' });
    }

    console.log(`📦 Exporting project: ${project.fullName}`);

    // Set response headers for ZIP download
    res.setHeader('Content-Type', 'application/zip');
    res.setHeader('Content-Disposition', `attachment; filename="${project.fullName}.zip"`);

    // Create archiver instance
    const archive = archiver('zip', {
      zlib: { level: 9 } // Maximum compression
    });

    // Handle archiver errors
    archive.on('error', (err) => {
      console.error('❌ Archive error:', err);
      res.status(500).json({ success: false, error: err.message });
    });

    // Pipe archive to response
    archive.pipe(res);

    // Add all files from project directory, preserving structure
    // Exclude build artifacts, dependencies, and system files
    archive.glob('**/*', {
      cwd: project.path,
      ignore: [
        'node_modules/**',
        'build/**',
        'dist/**',
        '.next/**',
        '.cache/**',
        'coverage/**',
        '.env',
        '.env.local',
        '.env.*.local',
        '*.log',
        '.DS_Store',
        '.polyvibe-metadata.json'
      ]
    });

    // Finalize the archive
    await archive.finalize();

    console.log(`✅ Project exported: ${project.fullName}.zip`);

  } catch (error) {
    console.error('❌ Export error:', error);
    res.status(500).json({ success: false, error: error.message });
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

      if (type === 'cleanup-session') {
        // Handle cleanup request when user navigates away or clears chat
        console.log('🧹 Cleanup requested for session:', sessionId);
        
        try {
          // Get current project to find dev server port
          const currentProject = projectService.getCurrentProject();
          
          // Stop dev server for current project
          if (currentProject) {
            const devServerPort = 8000 + parseInt(currentProject.id.slice(-3), 36) % 1000;
            console.log(`🛑 Stopping dev server on port ${devServerPort} for project ${currentProject.id}`);
            
            exec(`lsof -ti :${devServerPort} | xargs kill -9 2>/dev/null`, (error) => {
              if (!error) {
                console.log(`✅ Stopped dev server on port ${devServerPort}`);
              }
            });
          }
          
          // Stop any python servers running on port 8000
          exec('lsof -ti :8000 | xargs kill -9 2>/dev/null', (error) => {
            if (!error) {
              console.log('🛑 Stopped python server on port 8000');
            }
          });
          
          // Clear current project for this session
          if (currentProject && currentProject.sessionId === sessionId) {
            projectService.currentProject = null;
            console.log('📁 Cleared current project for session');
          }
          
          ws.send(JSON.stringify({ type: 'cleanup-complete' }));
          console.log('✅ Session cleanup complete');
        } catch (error) {
          console.error('❌ Cleanup error:', error);
        }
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

      let geminiClient = sessions.get(sessionId);
      let qwenConfig = geminiClient.config;
      
      // Check if session already has a project, if not create one
      let currentProject = projectService.getCurrentProject();
      const needsNewProject = !currentProject || currentProject.sessionId !== sessionId;
      
      // Start AI enhancement and project creation in parallel
      const enhancementPromise = (async () => {
        try {
          console.log('🤖 Starting AI-powered prompt enhancement...');
          const enhancedPrompt = await promptEnhancer.enhancePrompt(message, geminiClient, GeminiEventType);
          console.log('✅ AI enhancement completed');
          return enhancedPrompt;
        } catch (error) {
          console.error('❌ Enhancement failed:', error);
          throw error;
        }
      })();
      
      if (needsNewProject) {
        console.log('📁 Creating new project for session...');
        currentProject = await projectService.createProject(message, sessionId);
        
        // Send project info to frontend FIRST
        ws.send(JSON.stringify({
          type: 'project-created',
          project: currentProject
        }));
        
        // Initialize progress tracking
        const progressSteps = [];
        
        // Reinitialize Qwen session with new project directory
        console.log('🔄 Reinitializing Qwen session with project directory...');
        
        const authType = process.env.OPENAI_API_KEY 
          ? AuthType.USE_OPENAI 
          : AuthType.QWEN_OAUTH;
        
        const newQwenConfig = new Config({
          sessionId: sessionId,
          targetDir: currentProject.path,
          cwd: currentProject.path,
          debugMode: false,
          model: process.env.QWEN_MODEL || process.env.OPENAI_MODEL || 'qwen-turbo',
          usageStatisticsEnabled: false,
          authType: authType,
          approvalMode: 'yolo',
          interactive: false,
        });

        await newQwenConfig.initialize();
        const contentGenConfig = createContentGeneratorConfig(newQwenConfig, authType);
        
        if (process.env.OPENAI_API_KEY) {
          contentGenConfig.apiKey = process.env.OPENAI_API_KEY;
        }
        if (process.env.OPENAI_BASE_URL) {
          contentGenConfig.baseURL = process.env.OPENAI_BASE_URL;
        }

        const contentGenerator = await createContentGenerator(contentGenConfig, newQwenConfig);
        const newClient = new GeminiClient(newQwenConfig);
        await newClient.initialize(contentGenConfig);
        await newClient.startChat();
        
        // Replace old session with new one
        sessions.set(sessionId, newClient);
        
        // Update references to use new client
        geminiClient = newClient;
        qwenConfig = newQwenConfig;
        
        // Project already notified to frontend earlier
        console.log(`📁 Project directory: ${currentProject.fullName}`);
        console.log(`✅ Session reinitialized with project directory`);
        console.log(`📂 Workspace root: ${newQwenConfig.getWorkspaceContext().getDirectories()[0]}`);
      } else {
        console.log('📂 Continuing with existing project:', currentProject.fullName);
        // Update references for existing project
        geminiClient = sessions.get(sessionId);
        qwenConfig = geminiClient.config;
      }
      
      // Wait for AI enhancement to complete
      const enhancedPrompt = await enhancementPromise;
      
      // Send enhanced prompt to frontend
      setTimeout(() => {
        ws.send(JSON.stringify({ 
          type: 'enhanced-prompt',
          original: enhancedPrompt.original,
          enhanced: enhancedPrompt.enhanced,
          promptType: enhancedPrompt.promptType
        }));
        console.log('📤 AI-generated enhanced prompt sent to frontend');
      }, 100);
      
      // Add directory constraint to the enhanced message
      const enhancedMessage = `${enhancedPrompt.enhanced}

CRITICAL INSTRUCTIONS:
- All files MUST be created in: ${currentProject.path}/
- Use subdirectories (src/, public/) but keep structure FLAT
- DO NOT use scaffolding tools (create-react-app, vite create, etc.)
- DO NOT create nested project folders (avoid: ${currentProject.path}/app-name/)
- Create files directly in root or simple subdirectories only

COMMAND RESTRICTIONS:
- ✅ ALLOWED: npm install, npm ci (dependency installation only)
- ❌ FORBIDDEN: npm start, npm run dev, vite, parcel, webpack serve
- ❌ DO NOT start any development servers - the system handles this automatically
- After npm install, respond with completion message immediately`;

      let currentMessages = [{ role: 'user', parts: [{ text: enhancedMessage }] }];
      let turnCount = 0;
      const maxTurns = 50; // Allow enough turns for complex projects
      
      while (turnCount < maxTurns) {
        turnCount++;
        const toolCallRequests = [];
        
        // Send message to model and collect events
        const stream = geminiClient.sendMessageStream(
          currentMessages[0]?.parts || [],
          new AbortController().signal,
          `prompt-${Date.now()}`
        );
        
        for await (const event of stream) {
          if (event.type === GeminiEventType.Content) {
            // Send text content to client
            const text = event.value;
            if (text) {
              console.log('📤 Sending text:', text.substring(0, 50));
              
              // Check if this is the completion message or part of it
              if (text.includes('Application completed successfully') || 
                  text.includes('✅ Application completed') ||
                  (text.trim() === '✅' || text.trim() === '!')) {
                // Send completion message to frontend (don't send as chunk)
                ws.send(JSON.stringify({
                  type: 'completion',
                  message: '✅ Application completed successfully! Your project is ready to use.'
                }));
                // Don't send as chunk - we want it only in chat, not in output
              } else {
                // Send text chunk to frontend (only if not completion message)
                ws.send(JSON.stringify({ type: 'chunk', text }));
              }
            }
          } else if (event.type === GeminiEventType.ToolCallRequest) {
            // Collect tool call requests
            toolCallRequests.push(event.value);
            console.log(`🔧 Tool call requested: ${event.value.name}`);
            
            // Get progress step for this tool execution
            const progressStep = getProgressStep(event.value.name, event.value.args);
            
            // Notify frontend
            ws.send(JSON.stringify({
              type: 'tool-executing',
              toolName: event.value.name,
              args: event.value.args,
              progressStep: progressStep
            }));
          }
        }
        
        // If there are tool calls, execute them and continue the loop
        if (toolCallRequests.length > 0) {
          console.log(`🔧 Executing ${toolCallRequests.length} tool(s)...`);
          const toolResponseParts = [];
          
          for (const requestInfo of toolCallRequests) {
            try {
              const toolResponse = await executeToolCall(
                qwenConfig,
                requestInfo,
                new AbortController().signal
              );
              
              console.log(`✅ Tool executed: ${requestInfo.name}`, requestInfo.args);
              
              // Auto-create .env file for React projects to enable iframe preview
              if (requestInfo.name === 'write_file' && 
                  requestInfo.args?.file_path && 
                  requestInfo.args.file_path.includes('package.json') &&
                  requestInfo.args.content?.includes('react-scripts')) {
                
                console.log('📝 Creating .env file for React project to allow iframe embedding');
                
                // Create .env file with DANGEROUSLY_DISABLE_HOST_CHECK
                const envPath = path.join(currentProject.path, '.env');
                const envContent = `# Auto-generated by PolyVibe to allow iframe preview
DANGEROUSLY_DISABLE_HOST_CHECK=true
SKIP_PREFLIGHT_CHECK=true
BROWSER=none
`;
                
                try {
                  await fs.writeFile(envPath, envContent);
                  console.log('✅ .env file created for iframe compatibility');
                  // Small delay to ensure file is written to disk
                  await new Promise(resolve => setTimeout(resolve, 100));
                } catch (error) {
                  console.warn('⚠️ Failed to create .env file:', error.message);
                }
              }
              
              if (toolResponse.error) {
                console.error(`❌ Tool error: ${requestInfo.name}`, toolResponse.error.message);
                
                ws.send(JSON.stringify({
                  type: 'tool-error',
                  toolName: requestInfo.name,
                  error: toolResponse.error.message
                }));
              } else {
                // Track file creation (write_file tool uses 'file_path' and 'content' params)
                if (requestInfo.name === 'write_file' && requestInfo.args?.file_path) {
                  const filePath = requestInfo.args.file_path;
                  const fileName = path.basename(filePath);
                  const relativePath = path.dirname(filePath).replace(currentProject.path, '').replace(/^\//, '');
                  const content = requestInfo.args.content || '';
                  
                  try {
                    const fileInfo = await projectService.addFile(fileName, content, relativePath);
                    console.log(`📄 Tracked file: ${fileInfo.path} (${fileInfo.size} bytes)`);
                    
                    // Notify frontend about new file with small delay for visual effect
                    ws.send(JSON.stringify({
                      type: 'file-created',
                      file: fileInfo
                    }));
                    
                    // Small delay to allow frontend to render before next file
                    await new Promise(resolve => setTimeout(resolve, 50));
                  } catch (error) {
                    console.warn(`Failed to track file: ${fileName}`, error.message);
                  }
                }
                
                // Check if this was npm install completing successfully
                console.log('🔍 Tool executed:', requestInfo.name, 'Args:', JSON.stringify(requestInfo.args));
                
                if ((requestInfo.name === 'run_terminal_cmd' || requestInfo.name === 'run_shell_command') && 
                    requestInfo.args?.command && 
                    requestInfo.args.command.includes('npm install')) {
                  
                  console.log('📦 npm install completed successfully');
                  
                  // Check if project needs dev server
                  try {
                    const indexInfo = await projectService.findIndexHtml(currentProject.id);
                    
                    if (indexInfo && indexInfo.needsDevServer) {
                      console.log('🚀 Auto-starting dev server after npm install...');
                      
                      // Notify frontend that dev server is starting
                      ws.send(JSON.stringify({
                        type: 'dev-server-starting',
                        projectId: currentProject.id
                      }));
                      
                      // CRITICAL: Wait for dev server to start before continuing
                      // This ensures frontend receives dev-server-ready message
                      // before "Application completed" message
                      try {
                        await startDevServerForProject(currentProject.id, currentProject.path, ws);
                        console.log('✅ Dev server started and frontend notified');
                      } catch (error) {
                        console.error('❌ Failed to auto-start dev server:', error.message);
                      }
                    }
                  } catch (error) {
                    console.warn('⚠️ Could not check if dev server needed:', error.message);
                  }
                }
                
                // Get progress step for completion
                const completedStep = getProgressStep(requestInfo.name, requestInfo.args);
                
                ws.send(JSON.stringify({
                  type: 'tool-completed',
                  toolName: requestInfo.name,
                  result: toolResponse.resultDisplay,
                  progressStep: completedStep
                }));
              }
              
              if (toolResponse.responseParts) {
                toolResponseParts.push(...toolResponse.responseParts);
              }
            } catch (error) {
              console.error(`❌ Failed to execute tool ${requestInfo.name}:`, error);
              
              ws.send(JSON.stringify({
                type: 'tool-error',
                toolName: requestInfo.name,
                error: error.message || 'Tool execution failed'
              }));
            }
          }
          
          // Set next message as tool responses
          currentMessages = [{ role: 'user', parts: toolResponseParts }];
          
          // Continue the loop to let model process tool results
          console.log(`🔄 Continuing with tool results...`);
        } else {
          // No more tool calls, we're done
          break;
        }
      }
      
      ws.send(JSON.stringify({ type: 'done' }));
      console.log(`✅ Response completed for ${sessionId} (${turnCount} turns)`);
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
    
    // Initialize project service
    await projectService.initialize();
    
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

