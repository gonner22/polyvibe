/**
 * PolyVibe Memory Executor
 * 
 * Handles memory operations for storing and retrieving
 * context and session data.
 */

/**
 * Memory Executor Class
 * 
 * Manages memory operations
 */
export class MemoryExecutor {
  constructor(logger) {
    this.logger = logger;
    this.memory = new Map();
  }

  /**
   * Store data in memory
   * @param {Object} params - Parameters
   * @param {Object} context - Execution context
   * @returns {Promise<Object>} Result object
   */
  async store(params, context) {
    const { key, value } = params;
    
    try {
      this.memory.set(key, value);
      
      this.logger.debug(`Stored in memory: ${key}`);
      
      return {
        success: true,
        key,
        stored: true
      };
      
    } catch (error) {
      this.logger.error(`Memory store failed: ${key}`, error);
      throw error;
    }
  }

  /**
   * Retrieve data from memory
   * @param {Object} params - Parameters
   * @param {Object} context - Execution context
   * @returns {Promise<Object>} Result object
   */
  async retrieve(params, context) {
    const { key } = params;
    
    try {
      const value = this.memory.get(key);
      
      if (value === undefined) {
        return {
          success: true,
          key,
          value: null,
          found: false
        };
      }
      
      this.logger.debug(`Retrieved from memory: ${key}`);
      
      return {
        success: true,
        key,
        value,
        found: true
      };
      
    } catch (error) {
      this.logger.error(`Memory retrieve failed: ${key}`, error);
      throw error;
    }
  }

  /**
   * Clear memory
   * @param {Object} params - Parameters
   * @param {Object} context - Execution context
   * @returns {Promise<Object>} Result object
   */
  async clear(params, context) {
    try {
      this.memory.clear();
      
      this.logger.debug('Memory cleared');
      
      return {
        success: true,
        cleared: true
      };
      
    } catch (error) {
      this.logger.error('Memory clear failed', error);
      throw error;
    }
  }
}

export default MemoryExecutor;


