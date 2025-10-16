/**
 * PolyVibe Tool Service
 * 
 * Main service that integrates the tools system with the backend.
 * Provides a clean interface for tool execution and template management.
 */

import ToolRegistry from '../tools/registry/toolRegistry.js';
import WebTemplates from '../tools/templates/webTemplates.js';
import BackendTemplates from '../tools/templates/backendTemplates.js';
import { getConfig } from '../config/tools.config.js';

/**
 * Tool Service Class
 * 
 * Main service that manages tool execution, template generation,
 * and provides a unified interface for the backend.
 */
export class ToolService {
  constructor() {
    this.toolRegistry = null;
    this.webTemplates = new WebTemplates();
    this.backendTemplates = new BackendTemplates();
    this.isInitialized = false;
  }

  /**
   * Initialize the tool service
   */
  async initialize() {
    try {
      console.log('🔧 Initializing Tool Service...');
      
      // Initialize tool registry
      this.toolRegistry = new ToolRegistry();
      await this.toolRegistry.initializeRegistry();
      
      this.isInitialized = true;
      console.log('✅ Tool Service initialized successfully');
      
    } catch (error) {
      console.error('❌ Failed to initialize Tool Service:', error);
      throw error;
    }
  }

  /**
   * Check if service is initialized
   * @returns {boolean} True if initialized
   */
  isReady() {
    return this.isInitialized && this.toolRegistry !== null;
  }

  /**
   * Execute a tool
   * @param {string} toolName - Name of the tool
   * @param {Object} params - Tool parameters
   * @param {Object} context - Execution context
   * @param {Object} options - Execution options
   * @returns {Promise<Object>} Tool execution result
   */
  async executeTool(toolName, params, context, options = {}) {
    if (!this.isReady()) {
      throw new Error('Tool Service is not initialized');
    }

    try {
      return await this.toolRegistry.executeTool(toolName, params, context, options);
    } catch (error) {
      console.error(`Tool execution failed: ${toolName}`, error);
      throw error;
    }
  }

  /**
   * Generate structured prompt for web development
   * @param {string} userPrompt - Original user prompt
   * @param {string} type - Template type
   * @returns {Object} Structured prompt
   */
  generateWebPrompt(userPrompt, type = 'standard') {
    return this.webTemplates.generateStructuredPrompt(userPrompt, type);
  }

  /**
   * Generate structured prompt for backend development
   * @param {string} userPrompt - Original user prompt
   * @param {string} type - Template type
   * @returns {Object} Structured prompt
   */
  generateBackendPrompt(userPrompt, type = 'standard') {
    return this.backendTemplates.generateStructuredPrompt(userPrompt, type);
  }

  /**
   * Detect project type from user prompt
   * @param {string} prompt - User prompt
   * @returns {Object} Project type and template
   */
  detectProjectType(prompt) {
    const lowerPrompt = prompt.toLowerCase();
    
    // Web development keywords
    const webKeywords = [
      'website', 'web app', 'frontend', 'react', 'vue', 'angular',
      'html', 'css', 'javascript', 'landing page', 'portfolio',
      'dashboard', 'ui', 'ux', 'interface'
    ];
    
    // Backend development keywords
    const backendKeywords = [
      'api', 'backend', 'server', 'database', 'microservice',
      'rest', 'graphql', 'websocket', 'authentication', 'auth',
      'admin', 'cms', 'ecommerce backend'
    ];
    
    // Check for web keywords
    const hasWebKeywords = webKeywords.some(keyword => 
      lowerPrompt.includes(keyword)
    );
    
    // Check for backend keywords
    const hasBackendKeywords = backendKeywords.some(keyword => 
      lowerPrompt.includes(keyword)
    );
    
    if (hasWebKeywords && !hasBackendKeywords) {
      return { type: 'web', category: 'web-development' };
    } else if (hasBackendKeywords && !hasWebKeywords) {
      return { type: 'backend', category: 'backend-development' };
    } else if (hasWebKeywords && hasBackendKeywords) {
      return { type: 'fullstack', category: 'fullstack-development' };
    } else {
      // Default to web for ambiguous cases
      return { type: 'web', category: 'web-development' };
    }
  }

  /**
   * Process user prompt and generate structured response
   * @param {string} userPrompt - Original user prompt
   * @returns {Object} Structured response
   */
  processPrompt(userPrompt) {
    const projectType = this.detectProjectType(userPrompt);
    
    let structuredPrompt;
    if (projectType.type === 'backend') {
      structuredPrompt = this.generateBackendPrompt(userPrompt, 'standard');
    } else if (projectType.type === 'fullstack') {
      // Use web template as base for fullstack
      structuredPrompt = this.generateWebPrompt(userPrompt, 'fullstack');
    } else {
      structuredPrompt = this.generateWebPrompt(userPrompt, 'standard');
    }
    
    return {
      ...structuredPrompt,
      projectType: projectType.type,
      category: projectType.category
    };
  }

  /**
   * Get available tools for a project type
   * @param {string} projectType - Type of project
   * @returns {Array} Array of available tools
   */
  getAvailableTools(projectType) {
    if (!this.isReady()) {
      return [];
    }

    const allTools = this.toolRegistry.getAllTools();
    
    // Filter tools based on project type
    if (projectType === 'backend') {
      return allTools.filter(tool => 
        tool.category === 'filesystem' || 
        tool.category === 'system' ||
        tool.category === 'web'
      );
    } else {
      return allTools; // All tools available for web/fullstack
    }
  }

  /**
   * Get tool statistics
   * @returns {Object} Tool statistics
   */
  getStatistics() {
    if (!this.isReady()) {
      return null;
    }
    
    return this.toolRegistry.getStatistics();
  }

  /**
   * Clear tool cache
   */
  clearCache() {
    if (this.isReady()) {
      this.toolRegistry.clearCache();
    }
  }

  /**
   * Shutdown the tool service
   */
  async shutdown() {
    if (this.toolRegistry) {
      await this.toolRegistry.shutdown();
    }
    this.isInitialized = false;
    console.log('🔧 Tool Service shutdown complete');
  }
}

// Create singleton instance
export const toolService = new ToolService();

export default toolService;
