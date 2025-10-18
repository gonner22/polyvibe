/**
 * PolyVibe Tool Logger System
 * 
 * Provides comprehensive logging for tool execution with
 * configurable levels, file rotation, and structured output.
 */

import fs from 'fs-extra';
import path from 'path';

/**
 * Log Levels
 */
export const LOG_LEVELS = {
  DEBUG: 0,
  INFO: 1,
  WARN: 2,
  ERROR: 3
};

/**
 * Tool Logger Class
 * 
 * Manages logging for tool execution with configurable
 * levels, file output, and structured logging.
 */
export class ToolLogger {
  constructor(config) {
    this.config = config;
    this.logLevel = LOG_LEVELS[config.level] || LOG_LEVELS.INFO;
    this.logDirectory = config.logDirectory || './logs';
    this.sessionId = this.generateSessionId();
    
    this.initializeLogging();
  }

  /**
   * Initialize logging system
   */
  async initializeLogging() {
    try {
      // Ensure log directory exists
      await fs.ensureDir(this.logDirectory);
      await fs.ensureDir(path.join(this.logDirectory, 'tools'));
      await fs.ensureDir(path.join(this.logDirectory, 'sessions'));
      await fs.ensureDir(path.join(this.logDirectory, 'errors'));
      
      // Create session log file
      this.sessionLogFile = path.join(
        this.logDirectory, 
        'sessions', 
        `session-${this.sessionId}.log`
      );
      
      // Log initialization
      this.info('Tool logger initialized', {
        sessionId: this.sessionId,
        logLevel: this.config.level,
        logDirectory: this.logDirectory
      });
      
    } catch (error) {
      console.error('Failed to initialize logging system:', error);
      throw error;
    }
  }

  /**
   * Generate unique session ID
   * @returns {string} Session ID
   */
  generateSessionId() {
    return `session-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  }

  /**
   * Check if log level should be logged
   * @param {number} level - Log level to check
   * @returns {boolean} True if should log
   */
  shouldLog(level) {
    return level >= this.logLevel;
  }

  /**
   * Format log message
   * @param {string} level - Log level name
   * @param {string} message - Log message
   * @param {Object} meta - Additional metadata
   * @returns {string} Formatted log message
   */
  formatMessage(level, message, meta = {}) {
    const timestamp = new Date().toISOString();
    const metaStr = Object.keys(meta).length > 0 ? ` ${JSON.stringify(meta)}` : '';
    
    return `[${timestamp}] [${level}] [${this.sessionId}] ${message}${metaStr}`;
  }

  /**
   * Write log to file
   * @param {string} message - Formatted log message
   * @param {string} level - Log level
   */
  async writeToFile(message, level) {
    try {
      if (this.config.enableFileLogging) {
        // Write to session log
        await fs.appendFile(this.sessionLogFile, message + '\n');
        
        // Write to level-specific log if ERROR
        if (level === 'ERROR') {
          const errorLogFile = path.join(
            this.logDirectory,
            'errors',
            `errors-${new Date().toISOString().split('T')[0]}.log`
          );
          await fs.appendFile(errorLogFile, message + '\n');
        }
      }
    } catch (error) {
      console.error('Failed to write to log file:', error);
    }
  }

  /**
   * Write log to console
   * @param {string} message - Formatted log message
   * @param {string} level - Log level
   */
  writeToConsole(message, level) {
    if (this.config.enableConsoleLogging) {
      const colors = {
        DEBUG: '\x1b[36m', // Cyan
        INFO: '\x1b[32m',  // Green
        WARN: '\x1b[33m',  // Yellow
        ERROR: '\x1b[31m', // Red
        RESET: '\x1b[0m'
      };
      
      const color = colors[level] || colors.RESET;
      console.log(`${color}${message}${colors.RESET}`);
    }
  }

  /**
   * Log message
   * @param {string} level - Log level
   * @param {string} message - Log message
   * @param {Object} meta - Additional metadata
   */
  async log(level, message, meta = {}) {
    if (!this.shouldLog(LOG_LEVELS[level])) {
      return;
    }
    
    const formattedMessage = this.formatMessage(level, message, meta);
    
    // Write to console
    this.writeToConsole(formattedMessage, level);
    
    // Write to file
    await this.writeToFile(formattedMessage, level);
  }

  /**
   * Debug log
   * @param {string} message - Log message
   * @param {Object} meta - Additional metadata
   */
  async debug(message, meta = {}) {
    await this.log('DEBUG', message, meta);
  }

  /**
   * Info log
   * @param {string} message - Log message
   * @param {Object} meta - Additional metadata
   */
  async info(message, meta = {}) {
    await this.log('INFO', message, meta);
  }

  /**
   * Warning log
   * @param {string} message - Log message
   * @param {Object} meta - Additional metadata
   */
  async warn(message, meta = {}) {
    await this.log('WARN', message, meta);
  }

  /**
   * Error log
   * @param {string} message - Log message
   * @param {Object} meta - Additional metadata
   */
  async error(message, meta = {}) {
    await this.log('ERROR', message, meta);
  }

  /**
   * Log tool execution
   * @param {string} toolName - Name of the tool
   * @param {Object} params - Tool parameters
   * @param {Object} result - Tool execution result
   * @param {number} duration - Execution duration in milliseconds
   */
  async logToolExecution(toolName, params, result, duration) {
    const meta = {
      type: 'tool_execution',
      toolName,
      params: this.sanitizeParams(params),
      success: result.success !== false,
      duration,
      resultSize: JSON.stringify(result).length
    };
    
    const message = `Tool executed: ${toolName} (${duration}ms)`;
    await this.info(message, meta);
    
    // Write to tools-specific log
    if (this.config.enableFileLogging) {
      const toolsLogFile = path.join(
        this.logDirectory,
        'tools',
        `tools-${new Date().toISOString().split('T')[0]}.log`
      );
      
      const logEntry = {
        timestamp: new Date().toISOString(),
        sessionId: this.sessionId,
        ...meta
      };
      
      await fs.appendFile(toolsLogFile, JSON.stringify(logEntry) + '\n');
    }
  }

  /**
   * Log tool error
   * @param {string} toolName - Name of the tool
   * @param {Object} params - Tool parameters
   * @param {Error} error - Error object
   */
  async logToolError(toolName, params, error) {
    const meta = {
      type: 'tool_error',
      toolName,
      params: this.sanitizeParams(params),
      error: error.message,
      stack: error.stack
    };
    
    const message = `Tool error: ${toolName} - ${error.message}`;
    await this.error(message, meta);
    
    // Write to error-specific log
    if (this.config.enableFileLogging) {
      const errorLogFile = path.join(
        this.logDirectory,
        'errors',
        `tool-errors-${new Date().toISOString().split('T')[0]}.log`
      );
      
      const logEntry = {
        timestamp: new Date().toISOString(),
        sessionId: this.sessionId,
        ...meta
      };
      
      await fs.appendFile(errorLogFile, JSON.stringify(logEntry) + '\n');
    }
  }

  /**
   * Sanitize parameters for logging
   * @param {Object} params - Parameters to sanitize
   * @returns {Object} Sanitized parameters
   */
  sanitizeParams(params) {
    const sanitized = {};
    
    for (const [key, value] of Object.entries(params)) {
      if (typeof value === 'string' && value.length > 200) {
        // Truncate long strings
        sanitized[key] = value.substring(0, 200) + '...';
      } else if (typeof value === 'object' && value !== null) {
        // Handle objects (but don't deep clone for performance)
        sanitized[key] = '[Object]';
      } else {
        sanitized[key] = value;
      }
    }
    
    return sanitized;
  }

  /**
   * Set log level
   * @param {string} level - New log level
   */
  setLogLevel(level) {
    if (level in LOG_LEVELS) {
      this.logLevel = LOG_LEVELS[level];
      this.info(`Log level changed to: ${level}`);
    } else {
      this.warn(`Invalid log level: ${level}`);
    }
  }

  /**
   * Get current session ID
   * @returns {string} Session ID
   */
  getSessionId() {
    return this.sessionId;
  }

  /**
   * Get log statistics
   * @returns {Object} Log statistics
   */
  getStats() {
    return {
      sessionId: this.sessionId,
      logLevel: this.config.level,
      logDirectory: this.logDirectory,
      sessionLogFile: this.sessionLogFile
    };
  }

  /**
   * Shutdown logger
   */
  async shutdown() {
    await this.info('Tool logger shutting down');
    
    // Perform any cleanup if needed
    // (e.g., flush remaining logs, close file handles)
  }
}

export default ToolLogger;


