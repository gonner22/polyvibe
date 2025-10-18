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
        'Responsive design with modern UI/UX',
        'Interactive components and animations',
        'SEO optimization and performance',
        'Cross-browser compatibility',
        'Accessibility compliance (WCAG 2.1)',
        'Mobile-first responsive layout',
        'Fast loading and optimized assets'
      ],
      
      designApproach: [
        'Clean, intuitive interface design',
        'Consistent color palette and typography',
        'Modern design system with reusable components',
        'Smooth animations and micro-interactions',
        'User-centered design principles',
        'Visual hierarchy and clear navigation',
        'Accessible color contrasts and readable fonts'
      ],
      
      structure: [
        'HTML5 semantic structure',
        'CSS3 with modern features and variables',
        'Vanilla JavaScript or modern framework',
        'Responsive grid and flexbox layouts',
        'Component-based architecture',
        'Optimized assets and performance'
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
        'Interactive user interface',
        'Real-time functionality',
        'Data persistence and management',
        'Cross-platform compatibility',
        'Performance optimization',
        'User authentication and security',
        'Modern development practices'
      ],
      
      designApproach: [
        'Component-based architecture',
        'State management and data flow',
        'Responsive and adaptive design',
        'Progressive enhancement',
        'User experience optimization',
        'Performance monitoring',
        'Scalable code structure'
      ],
      
      structure: [
        'Project setup and configuration',
        'Core application logic',
        'User interface components',
        'Data handling and API integration',
        'Styling and theming',
        'Testing and optimization'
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
        'RESTful API endpoints',
        'Database integration and management',
        'Authentication and authorization',
        'Error handling and validation',
        'Performance and scalability',
        'Security best practices',
        'Documentation and testing'
      ],
      
      designApproach: [
        'Modular and maintainable architecture',
        'Separation of concerns',
        'Middleware and routing patterns',
        'Data validation and sanitization',
        'Logging and monitoring',
        'Environment configuration',
        'Code organization and standards'
      ],
      
      structure: [
        'Server setup and configuration',
        'API route definitions',
        'Database models and schemas',
        'Middleware and utilities',
        'Authentication system',
        'Error handling and logging'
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
        'Real-time communication and updates',
        'User authentication and session management',
        'Database design and optimization',
        'API design and documentation',
        'Deployment and DevOps practices',
        'Monitoring and analytics'
      ],
      
      designApproach: [
        'Full-stack architecture patterns',
        'Client-server communication',
        'State synchronization',
        'Security across all layers',
        'Performance optimization',
        'Scalability planning',
        'Testing and quality assurance'
      ],
      
      structure: [
        'Frontend application setup',
        'Backend API development',
        'Database design and integration',
        'Authentication and authorization',
        'Real-time features',
        'Deployment configuration'
      ]
    };
  }
}
