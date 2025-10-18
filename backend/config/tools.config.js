/**
 * PolyVibe Tools System Configuration
 * 
 * This file contains the main configuration for the tools system,
 * including caching, logging, and tool-specific settings.
 */

export const TOOLS_CONFIG = {
  // Cache Configuration
  cache: {
    enabled: true,
    defaultTTL: 300000, // 5 minutes in milliseconds
    maxSize: 100, // Maximum number of cache entries
    cleanupInterval: 600000, // 10 minutes cleanup interval
    
    // Tool-specific TTL settings
    toolTTL: {
      'read_file': 600000, // 10 minutes
      'list_directory': 300000, // 5 minutes
      'grep_search': 300000, // 5 minutes
      'glob_search': 300000, // 5 minutes
      'web_fetch': 1800000, // 30 minutes
      'web_search': 1800000, // 30 minutes
      'read_many_files': 600000, // 10 minutes
      'get_weather': 1800000, // 30 minutes (weather data)
      'get_forecast': 3600000 // 60 minutes (forecast data)
    }
  },

  // Logging Configuration
  logging: {
    level: 'INFO', // DEBUG, INFO, WARN, ERROR
    enableFileLogging: true,
    enableConsoleLogging: true,
    logDirectory: './logs',
    
    // Log rotation settings
    rotation: {
      maxSize: '10MB',
      maxFiles: 5,
      compress: true
    },
    
    // Log formats
    formats: {
      console: 'combined',
      file: 'combined'
    }
  },

  // Tool Execution Configuration
  execution: {
    timeout: 30000, // 30 seconds default timeout
    maxRetries: 3,
    retryDelay: 1000, // 1 second
    
    // Tool-specific timeouts
    toolTimeouts: {
      'web_fetch': 15000, // 15 seconds
      'web_search': 20000, // 20 seconds
      'run_shell_command': 60000, // 60 seconds
      'grep_search': 10000 // 10 seconds
    }
  },

  // Security Configuration
  security: {
    // File operations
    allowedFileExtensions: [
      '.js', '.jsx', '.ts', '.tsx', '.json', '.md', '.html', '.css', '.scss',
      '.py', '.java', '.cpp', '.c', '.h', '.php', '.rb', '.go', '.rs',
      '.txt', '.yml', '.yaml', '.xml', '.sql'
    ],
    
    // Restricted file patterns
    restrictedPatterns: [
      '**/.env*',
      '**/node_modules/**',
      '**/.git/**',
      '**/dist/**',
      '**/build/**',
      '**/*.log',
      '**/package-lock.json'
    ],
    
    // Shell command whitelist
    allowedShellCommands: [
      'npm', 'yarn', 'pnpm',
      'git', 'ls', 'cat', 'grep', 'find',
      'mkdir', 'rmdir', 'cp', 'mv',
      'node', 'npm run', 'yarn run'
    ],
    
    // Web request restrictions
    webRequests: {
      maxRedirects: 5,
      timeout: 15000,
      userAgent: 'PolyVibe-Tools/1.0',
      allowedProtocols: ['http:', 'https:']
    }
  },

  // Performance Configuration
  performance: {
    // Memory limits
    memoryLimit: 100 * 1024 * 1024, // 100MB
    
    // Concurrent operations
    maxConcurrentOperations: 5,
    
    // Rate limiting
    rateLimit: {
      webRequests: 10, // 10 requests per minute
      fileOperations: 100, // 100 operations per minute
      shellCommands: 5 // 5 commands per minute
    }
  },

  // Project Configuration
  project: {
    // Base directory for generated projects
    baseDirectory: './generated-projects',
    
    // Default project structure
    defaultStructure: {
      web: ['index.html', 'style.css', 'script.js', 'assets/'],
      backend: ['server.js', 'package.json', 'routes/', 'models/'],
      fullstack: ['frontend/', 'backend/', 'package.json', 'README.md']
    },
    
    // Template directories
    templateDirectories: {
      web: './tools/templates/web/',
      backend: './tools/templates/backend/',
      common: './tools/templates/common/'
    }
  },

  // Development Configuration
  development: {
    // Enable development mode features
    devMode: process.env.NODE_ENV === 'development',
    
    // Hot reload for templates
    hotReload: true,
    
    // Debug information
    debugInfo: true,
    
    // Mock tools for testing
    mockTools: false
  }
};

/**
 * Get configuration value by path
 * @param {string} path - Dot-separated path to configuration value
 * @returns {any} Configuration value
 */
export function getConfig(path) {
  const keys = path.split('.');
  let value = TOOLS_CONFIG;
  
  for (const key of keys) {
    if (value && typeof value === 'object' && key in value) {
      value = value[key];
    } else {
      return undefined;
    }
  }
  
  return value;
}

/**
 * Set configuration value by path
 * @param {string} path - Dot-separated path to configuration value
 * @param {any} value - New configuration value
 */
export function setConfig(path, value) {
  const keys = path.split('.');
  const lastKey = keys.pop();
  let target = TOOLS_CONFIG;
  
  for (const key of keys) {
    if (!target[key] || typeof target[key] !== 'object') {
      target[key] = {};
    }
    target = target[key];
  }
  
  target[lastKey] = value;
}

/**
 * Validate configuration
 * @returns {boolean} True if configuration is valid
 */
export function validateConfig() {
  try {
    // Validate cache configuration
    if (TOOLS_CONFIG.cache.defaultTTL < 0) {
      throw new Error('Cache TTL must be positive');
    }
    
    // Validate logging configuration
    const validLogLevels = ['DEBUG', 'INFO', 'WARN', 'ERROR'];
    if (!validLogLevels.includes(TOOLS_CONFIG.logging.level)) {
      throw new Error(`Invalid log level: ${TOOLS_CONFIG.logging.level}`);
    }
    
    // Validate execution configuration
    if (TOOLS_CONFIG.execution.timeout < 1000) {
      throw new Error('Execution timeout must be at least 1 second');
    }
    
    return true;
  } catch (error) {
    console.error('Configuration validation failed:', error.message);
    return false;
  }
}

export default TOOLS_CONFIG;


