/**
 * PolyVibe Tool Registry
 * 
 * Central registry for managing and executing all available tools.
 * Provides tool registration, categorization, and execution capabilities.
 */

import { TOOLS_CONFIG } from '../../config/tools.config.js';

/**
 * Tool Registry Class
 * 
 * Manages all available tools, their execution, and provides
 * a centralized interface for tool operations.
 */
export class ToolRegistry {
  constructor() {
    this.tools = new Map();
    this.categories = new Map();
    this.executors = new Map();
    this.cache = null;
    this.logger = null;
    
    this.initializeRegistry();
  }

  /**
   * Initialize the tool registry
   */
  async initializeRegistry() {
    try {
      // Import and initialize cache system
      const { ToolCache } = await import('../cache/toolCache.js');
      this.cache = new ToolCache(TOOLS_CONFIG.cache);
      
      // Import and initialize logger
      const { ToolLogger } = await import('../logging/toolLogger.js');
      this.logger = new ToolLogger(TOOLS_CONFIG.logging);
      
      // Load tool executors
      await this.loadExecutors();
      
      // Register all tools
      await this.registerTools();
      
      this.logger.info('Tool registry initialized successfully');
    } catch (error) {
      console.error('Failed to initialize tool registry:', error);
      throw error;
    }
  }

  /**
   * Load tool executors
   */
  async loadExecutors() {
    try {
      const { FileSystemExecutor } = await import('../executors/fileSystemExecutor.js');
      const { ShellExecutor } = await import('../executors/shellExecutor.js');
      const { WebExecutor } = await import('../executors/webExecutor.js');
      const { MemoryExecutor } = await import('../executors/memoryExecutor.js');
      const { WeatherExecutor } = await import('../executors/weatherExecutor.js');
      
      this.executors.set('filesystem', new FileSystemExecutor(this.logger));
      this.executors.set('shell', new ShellExecutor(this.logger));
      this.executors.set('web', new WebExecutor(this.logger));
      this.executors.set('memory', new MemoryExecutor(this.logger));
      this.executors.set('weather', new WeatherExecutor(this.logger));
      
      this.logger.debug('Tool executors loaded successfully');
    } catch (error) {
      this.logger.error('Failed to load tool executors:', error);
      throw error;
    }
  }

  /**
   * Register all available tools
   */
  async registerTools() {
    const toolDefinitions = [
      // File System Tools
      {
        name: 'read_file',
        displayName: 'ReadFile',
        category: 'filesystem',
        description: 'Read content from a file',
        parameters: {
          type: 'object',
          properties: {
            path: { type: 'string', description: 'File path to read' }
          },
          required: ['path']
        },
        executor: 'filesystem',
        method: 'readFile'
      },
      {
        name: 'write_file',
        displayName: 'WriteFile',
        category: 'filesystem',
        description: 'Write content to a file',
        parameters: {
          type: 'object',
          properties: {
            path: { type: 'string', description: 'File path to write' },
            content: { type: 'string', description: 'Content to write' }
          },
          required: ['path', 'content']
        },
        executor: 'filesystem',
        method: 'writeFile'
      },
      {
        name: 'list_directory',
        displayName: 'ListDirectory',
        category: 'filesystem',
        description: 'List directory contents',
        parameters: {
          type: 'object',
          properties: {
            path: { type: 'string', description: 'Directory path to list' },
            ignore: { type: 'array', description: 'Patterns to ignore' }
          },
          required: ['path']
        },
        executor: 'filesystem',
        method: 'listDirectory'
      },
      {
        name: 'grep_search',
        displayName: 'GrepSearch',
        category: 'filesystem',
        description: 'Search patterns in files',
        parameters: {
          type: 'object',
          properties: {
            pattern: { type: 'string', description: 'Search pattern' },
            path: { type: 'string', description: 'Directory to search' }
          },
          required: ['pattern', 'path']
        },
        executor: 'filesystem',
        method: 'grepSearch'
      },
      
      // Web Tools
      {
        name: 'web_fetch',
        displayName: 'WebFetch',
        category: 'web',
        description: 'Fetch content from URL',
        parameters: {
          type: 'object',
          properties: {
            url: { type: 'string', description: 'URL to fetch' }
          },
          required: ['url']
        },
        executor: 'web',
        method: 'fetch'
      },
      {
        name: 'web_search',
        displayName: 'WebSearch',
        category: 'web',
        description: 'Perform web search',
        parameters: {
          type: 'object',
          properties: {
            query: { type: 'string', description: 'Search query' },
            limit: { type: 'number', description: 'Number of results' }
          },
          required: ['query']
        },
        executor: 'web',
        method: 'search'
      },
      
      // System Tools
      {
        name: 'run_shell_command',
        displayName: 'RunShellCommand',
        category: 'system',
        description: 'Execute shell command',
        parameters: {
          type: 'object',
          properties: {
            command: { type: 'string', description: 'Command to execute' },
            cwd: { type: 'string', description: 'Working directory' }
          },
          required: ['command']
        },
        executor: 'shell',
        method: 'execute'
      },
      
      // Weather Tools
      {
        name: 'get_weather',
        displayName: 'GetWeather',
        category: 'weather',
        description: 'Get current weather for a location',
        parameters: {
          type: 'object',
          properties: {
            location: { type: 'string', description: 'Location to get weather for' },
            units: { type: 'string', description: 'Units (metric or imperial)', default: 'metric' }
          },
          required: ['location']
        },
        executor: 'weather',
        method: 'getWeather'
      },
      {
        name: 'get_forecast',
        displayName: 'GetForecast',
        category: 'weather',
        description: 'Get weather forecast for a location',
        parameters: {
          type: 'object',
          properties: {
            location: { type: 'string', description: 'Location to get forecast for' },
            days: { type: 'number', description: 'Number of days (max 7)', default: 5 },
            units: { type: 'string', description: 'Units (metric or imperial)', default: 'metric' }
          },
          required: ['location']
        },
        executor: 'weather',
        method: 'getForecast'
      }
    ];

    for (const toolDef of toolDefinitions) {
      this.registerTool(toolDef);
    }
    
    this.logger.info(`Registered ${toolDefinitions.length} tools`);
  }

  /**
   * Register a tool
   * @param {Object} toolDefinition - Tool definition object
   */
  registerTool(toolDefinition) {
    const tool = {
      ...toolDefinition,
      registeredAt: new Date().toISOString()
    };
    
    this.tools.set(tool.name, tool);
    this.categorizeTool(tool);
    
    this.logger.debug(`Registered tool: ${tool.name}`);
  }

  /**
   * Categorize a tool
   * @param {Object} tool - Tool object
   */
  categorizeTool(tool) {
    if (!this.categories.has(tool.category)) {
      this.categories.set(tool.category, []);
    }
    this.categories.get(tool.category).push(tool);
  }

  /**
   * Get tool by name
   * @param {string} toolName - Name of the tool
   * @returns {Object|null} Tool definition or null if not found
   */
  getTool(toolName) {
    return this.tools.get(toolName) || null;
  }

  /**
   * Get tools by category
   * @param {string} category - Tool category
   * @returns {Array} Array of tools in the category
   */
  getToolsByCategory(category) {
    return this.categories.get(category) || [];
  }

  /**
   * Get all tools
   * @returns {Array} Array of all registered tools
   */
  getAllTools() {
    return Array.from(this.tools.values());
  }

  /**
   * Execute a tool
   * @param {string} toolName - Name of the tool to execute
   * @param {Object} params - Tool parameters
   * @param {Object} context - Execution context
   * @param {Object} options - Execution options
   * @returns {Promise<Object>} Tool execution result
   */
  async executeTool(toolName, params, context, options = {}) {
    const startTime = Date.now();
    
    try {
      // Get tool definition
      const tool = this.getTool(toolName);
      if (!tool) {
        throw new Error(`Tool '${toolName}' not found`);
      }
      
      // Validate parameters
      this.validateToolParams(tool, params);
      
      // Check cache if enabled
      if (options.useCache !== false && this.cache) {
        const cachedResult = this.cache.get(toolName, params);
        if (cachedResult) {
          this.logger.debug(`Cache hit for tool: ${toolName}`);
          return {
            ...cachedResult,
            cached: true,
            executionTime: Date.now() - startTime
          };
        }
      }
      
      // Get executor
      const executor = this.executors.get(tool.executor);
      if (!executor) {
        throw new Error(`Executor '${tool.executor}' not found`);
      }
      
      // Execute tool
      this.logger.info(`Executing tool: ${toolName}`);
      const result = await executor[tool.method](params, context);
      
      // Cache result if applicable
      if (options.useCache !== false && this.cache && this.shouldCacheTool(toolName)) {
        this.cache.set(toolName, params, result);
      }
      
      const executionTime = Date.now() - startTime;
      
      // Log execution
      this.logger.logToolExecution(toolName, params, result, executionTime);
      
      return {
        ...result,
        cached: false,
        executionTime,
        toolName
      };
      
    } catch (error) {
      const executionTime = Date.now() - startTime;
      this.logger.logToolError(toolName, params, error);
      
      throw {
        error: error.message,
        toolName,
        params,
        executionTime
      };
    }
  }

  /**
   * Validate tool parameters
   * @param {Object} tool - Tool definition
   * @param {Object} params - Parameters to validate
   */
  validateToolParams(tool, params) {
    const schema = tool.parameters;
    
    // Check required parameters
    if (schema.required) {
      for (const requiredParam of schema.required) {
        if (!(requiredParam in params)) {
          throw new Error(`Missing required parameter: ${requiredParam}`);
        }
      }
    }
    
    // Validate parameter types
    if (schema.properties) {
      for (const [paramName, paramDef] of Object.entries(schema.properties)) {
        if (paramName in params) {
          const value = params[paramName];
          const expectedType = paramDef.type;
          
          if (expectedType === 'string' && typeof value !== 'string') {
            throw new Error(`Parameter '${paramName}' must be a string`);
          }
          
          if (expectedType === 'number' && typeof value !== 'number') {
            throw new Error(`Parameter '${paramName}' must be a number`);
          }
          
          if (expectedType === 'array' && !Array.isArray(value)) {
            throw new Error(`Parameter '${paramName}' must be an array`);
          }
        }
      }
    }
  }

  /**
   * Check if tool should be cached
   * @param {string} toolName - Name of the tool
   * @returns {boolean} True if tool should be cached
   */
  shouldCacheTool(toolName) {
    const cacheConfig = TOOLS_CONFIG.cache.toolTTL;
    return toolName in cacheConfig;
  }

  /**
   * Get tool statistics
   * @returns {Object} Tool usage statistics
   */
  getStatistics() {
    return {
      totalTools: this.tools.size,
      categories: Object.fromEntries(
        Array.from(this.categories.entries()).map(([category, tools]) => [
          category, 
          tools.length
        ])
      ),
      cacheStats: this.cache ? this.cache.getStats() : null
    };
  }

  /**
   * Clear tool cache
   */
  clearCache() {
    if (this.cache) {
      this.cache.clear();
      this.logger.info('Tool cache cleared');
    }
  }

  /**
   * Shutdown the registry
   */
  async shutdown() {
    if (this.cache) {
      await this.cache.shutdown();
    }
    
    if (this.logger) {
      await this.logger.shutdown();
    }
    
    this.logger?.info('Tool registry shutdown complete');
  }
}

export default ToolRegistry;
