/**
 * PolyVibe Tool Cache System
 * 
 * Provides intelligent caching for tool execution results
 * with configurable TTL, size limits, and cleanup strategies.
 */

/**
 * Tool Cache Class
 * 
 * Manages caching of tool execution results with configurable
 * TTL, size limits, and automatic cleanup.
 */
export class ToolCache {
  constructor(config) {
    this.config = config;
    this.cache = new Map();
    this.stats = {
      hits: 0,
      misses: 0,
      sets: 0,
      deletes: 0,
      cleanups: 0
    };
    
    this.cleanupInterval = null;
    this.startCleanupTimer();
  }

  /**
   * Generate cache key for tool execution
   * @param {string} toolName - Name of the tool
   * @param {Object} params - Tool parameters
   * @returns {string} Cache key
   */
  generateKey(toolName, params) {
    // Sort parameters to ensure consistent keys
    const sortedParams = Object.keys(params)
      .sort()
      .reduce((result, key) => {
        result[key] = params[key];
        return result;
      }, {});
    
    return `${toolName}:${JSON.stringify(sortedParams)}`;
  }

  /**
   * Check if cache entry exists and is valid
   * @param {string} toolName - Name of the tool
   * @param {Object} params - Tool parameters
   * @returns {boolean} True if valid cache entry exists
   */
  has(toolName, params) {
    const key = this.generateKey(toolName, params);
    const entry = this.cache.get(key);
    
    if (!entry) {
      this.stats.misses++;
      return false;
    }
    
    // Check if entry has expired
    const ttl = this.getTTL(toolName);
    if (Date.now() - entry.timestamp > ttl) {
      this.cache.delete(key);
      this.stats.deletes++;
      this.stats.misses++;
      return false;
    }
    
    this.stats.hits++;
    return true;
  }

  /**
   * Get cached result
   * @param {string} toolName - Name of the tool
   * @param {Object} params - Tool parameters
   * @returns {any} Cached result or undefined
   */
  get(toolName, params) {
    const key = this.generateKey(toolName, params);
    const entry = this.cache.get(key);
    
    if (!entry) {
      this.stats.misses++;
      return undefined;
    }
    
    // Check if entry has expired
    const ttl = this.getTTL(toolName);
    if (Date.now() - entry.timestamp > ttl) {
      this.cache.delete(key);
      this.stats.deletes++;
      this.stats.misses++;
      return undefined;
    }
    
    this.stats.hits++;
    return entry.result;
  }

  /**
   * Set cached result
   * @param {string} toolName - Name of the tool
   * @param {Object} params - Tool parameters
   * @param {any} result - Result to cache
   */
  set(toolName, params, result) {
    const key = this.generateKey(toolName, params);
    
    // Check if cache is full and cleanup if necessary
    if (this.cache.size >= this.config.maxSize) {
      this.cleanup();
    }
    
    const entry = {
      result,
      timestamp: Date.now(),
      toolName,
      params: this.sanitizeParams(params)
    };
    
    this.cache.set(key, entry);
    this.stats.sets++;
  }

  /**
   * Delete cache entry
   * @param {string} toolName - Name of the tool
   * @param {Object} params - Tool parameters
   * @returns {boolean} True if entry was deleted
   */
  delete(toolName, params) {
    const key = this.generateKey(toolName, params);
    const deleted = this.cache.delete(key);
    
    if (deleted) {
      this.stats.deletes++;
    }
    
    return deleted;
  }

  /**
   * Clear all cache entries
   */
  clear() {
    this.cache.clear();
    this.stats = {
      hits: 0,
      misses: 0,
      sets: 0,
      deletes: 0,
      cleanups: 0
    };
  }

  /**
   * Get TTL for specific tool
   * @param {string} toolName - Name of the tool
   * @returns {number} TTL in milliseconds
   */
  getTTL(toolName) {
    return this.config.toolTTL?.[toolName] || this.config.defaultTTL;
  }

  /**
   * Sanitize parameters for logging/storage
   * @param {Object} params - Parameters to sanitize
   * @returns {Object} Sanitized parameters
   */
  sanitizeParams(params) {
    const sanitized = {};
    
    for (const [key, value] of Object.entries(params)) {
      if (typeof value === 'string' && value.length > 100) {
        // Truncate long strings
        sanitized[key] = value.substring(0, 100) + '...';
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
   * Clean up expired entries
   */
  cleanup() {
    const now = Date.now();
    let cleaned = 0;
    
    for (const [key, entry] of this.cache.entries()) {
      const ttl = this.getTTL(entry.toolName);
      
      if (now - entry.timestamp > ttl) {
        this.cache.delete(key);
        cleaned++;
      }
    }
    
    this.stats.cleanups++;
    
    if (cleaned > 0) {
      console.log(`Cache cleanup: removed ${cleaned} expired entries`);
    }
  }

  /**
   * Start cleanup timer
   */
  startCleanupTimer() {
    if (this.cleanupInterval) {
      clearInterval(this.cleanupInterval);
    }
    
    this.cleanupInterval = setInterval(() => {
      this.cleanup();
    }, this.config.cleanupInterval);
  }

  /**
   * Stop cleanup timer
   */
  stopCleanupTimer() {
    if (this.cleanupInterval) {
      clearInterval(this.cleanupInterval);
      this.cleanupInterval = null;
    }
  }

  /**
   * Get cache statistics
   * @returns {Object} Cache statistics
   */
  getStats() {
    const totalRequests = this.stats.hits + this.stats.misses;
    const hitRate = totalRequests > 0 ? (this.stats.hits / totalRequests) * 100 : 0;
    
    return {
      size: this.cache.size,
      maxSize: this.config.maxSize,
      hitRate: Math.round(hitRate * 100) / 100,
      ...this.stats
    };
  }

  /**
   * Get cache entries info
   * @returns {Array} Array of cache entry information
   */
  getEntries() {
    const entries = [];
    
    for (const [key, entry] of this.cache.entries()) {
      const ttl = this.getTTL(entry.toolName);
      const age = Date.now() - entry.timestamp;
      const remaining = Math.max(0, ttl - age);
      
      entries.push({
        key,
        toolName: entry.toolName,
        params: entry.params,
        age,
        remaining,
        ttl
      });
    }
    
    return entries.sort((a, b) => a.remaining - b.remaining);
  }

  /**
   * Shutdown cache system
   */
  async shutdown() {
    this.stopCleanupTimer();
    
    // Log final statistics
    const stats = this.getStats();
    console.log('Cache shutdown statistics:', stats);
    
    // Clear cache
    this.clear();
  }
}

export default ToolCache;


