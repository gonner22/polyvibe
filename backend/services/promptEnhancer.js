/**
 * PolyVibe Prompt Enhancer Service
 * 
 * Enhances user prompts with structured format similar to Base44:
 * - Key Features
 * - Design Approach  
 * - Structure
 * - Let me build this for you
 */

export class PromptEnhancer {
  constructor() {
    this.templates = {
      web: this.getWebTemplate(),
      app: this.getAppTemplate(),
      backend: this.getBackendTemplate(),
      fullstack: this.getFullstackTemplate()
    };
  }

  /**
   * Enhance user prompt with structured format
   * @param {string} userPrompt - Original user prompt
   * @returns {Object} Enhanced prompt with structure
   */
  enhancePrompt(userPrompt) {
    const promptType = this.detectPromptType(userPrompt);
    const template = this.templates[promptType] || this.templates.web;
    
    return {
      original: userPrompt,
      enhanced: this.buildEnhancedPrompt(userPrompt, template),
      type: promptType
    };
  }

  /**
   * Detect prompt type based on keywords
   * @param {string} prompt 
   * @returns {string} Prompt type
   */
  detectPromptType(prompt) {
    const lowerPrompt = prompt.toLowerCase();
    
    if (lowerPrompt.includes('backend') || lowerPrompt.includes('api') || lowerPrompt.includes('server')) {
      return 'backend';
    }
    if (lowerPrompt.includes('fullstack') || lowerPrompt.includes('full stack')) {
      return 'fullstack';
    }
    if (lowerPrompt.includes('app') || lowerPrompt.includes('application')) {
      return 'app';
    }
    
    return 'web'; // Default to web
  }

  /**
   * Build enhanced prompt with template (Base44 style)
   * @param {string} userPrompt 
   * @param {Object} template 
   * @returns {string} Enhanced prompt
   */
  buildEnhancedPrompt(userPrompt, template) {
    const keyFeatures = template.keyFeatures.join('\n• ');
    const designApproach = template.designApproach.join('\n• ');
    const structure = template.structure.join('\n• ');
    
    return `${userPrompt}

## Key Features:
• ${keyFeatures}

## Design Approach:
• ${designApproach}

## Structure:
• ${structure}

Let me build this for you:

IMPORTANT: You must follow this exact format:
1. Execute tools only (write_file, edit, search_replace, run_terminal_cmd)
2. Do NOT generate any additional text or explanations
3. Do NOT repeat the template structure
4. When all tools are executed, respond ONLY with: "✅ Application completed successfully!"

Create all files DIRECTLY in the current directory. Do NOT create subdirectories or nested folders.`;
  }

  /**
   * Get web development template
   * @returns {Object} Web template
   */
  getWebTemplate() {
    return {
      keyFeatures: [
        'Fully responsive design that works on all devices',
        'Interactive UI with smooth animations',
        'Modern, clean aesthetic with intuitive navigation',
        'Fast loading times and optimized performance',
        'Cross-browser compatible (Chrome, Firefox, Safari, Edge)'
      ],
      
      designApproach: [
        'Mobile-first responsive layout',
        'Consistent color scheme and typography',
        'Clear visual hierarchy and spacing',
        'Accessibility-focused design (WCAG 2.1)',
        'Semantic HTML for better SEO'
      ],
      
      structure: [
        'Single-page application with HTML/CSS/JavaScript',
        'Vanilla JavaScript for lightweight performance',
        'CSS Grid and Flexbox for layouts',
        'Modular code organization'
      ]
    };
  }

  /**
   * Get app development template
   * @returns {Object} App template
   */
  getAppTemplate() {
    return {
      keyFeatures: [
        'Interactive and dynamic user interface',
        'Real-time data updates and synchronization',
        'Local storage for data persistence',
        'Intuitive controls and user feedback',
        'Keyboard shortcuts and accessibility features'
      ],
      
      designApproach: [
        'Component-based architecture',
        'Event-driven programming model',
        'Clear separation of UI and logic',
        'Responsive state management',
        'User-friendly error messages and validation'
      ],
      
      structure: [
        'Modular JavaScript application',
        'Class-based components for organization',
        'Local storage API for persistence',
        'Event listeners for interactivity',
        'CSS modules for styling'
      ]
    };
  }

  /**
   * Get backend development template
   * @returns {Object} Backend template
   */
  getBackendTemplate() {
    return {
      keyFeatures: [
        'RESTful API with clear endpoints',
        'Database integration and queries',
        'User authentication and authorization',
        'Input validation and error handling',
        'Secure data transmission and storage'
      ],
      
      designApproach: [
        'Layered architecture (routes, controllers, services)',
        'RESTful API design principles',
        'Middleware for authentication and validation',
        'Environment-based configuration',
        'Comprehensive error handling'
      ],
      
      structure: [
        'Express.js server setup',
        'Route definitions and controllers',
        'Database models and schemas',
        'Middleware functions',
        'Utility and helper modules'
      ]
    };
  }

  /**
   * Get fullstack development template
   * @returns {Object} Fullstack template
   */
  getFullstackTemplate() {
    return {
      keyFeatures: [
        'Complete frontend and backend integration',
        'User authentication and session management',
        'Database with CRUD operations',
        'Real-time data synchronization',
        'Responsive UI with API integration'
      ],
      
      designApproach: [
        'Client-server architecture',
        'RESTful API communication',
        'Token-based authentication',
        'State management on frontend',
        'Scalable backend services'
      ],
      
      structure: [
        'Frontend: React/Vue with routing',
        'Backend: Node.js/Express API',
        'Database: MongoDB/PostgreSQL',
        'Authentication middleware',
        'API endpoints and services'
      ]
    };
  }
}
