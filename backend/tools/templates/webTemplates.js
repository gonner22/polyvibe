/**
 * PolyVibe Web Development Templates
 * 
 * Provides standardized templates and prompts for web development projects,
 * including React, Vue, HTML/CSS, and other web technologies.
 */

/**
 * Web Development Templates Class
 * 
 * Contains templates for different types of web development projects
 * and provides methods to generate standardized prompts.
 */
export class WebTemplates {
  constructor() {
    this.templates = {
      standard: this.getStandardTemplate(),
      react: this.getReactTemplate(),
      vue: this.getVueTemplate(),
      vanilla: this.getVanillaTemplate(),
      fullstack: this.getFullstackTemplate()
    };
  }

  /**
   * Get standard web development template
   * @returns {Object} Standard template object
   */
  getStandardTemplate() {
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
        'Component-based architecture',
        'Modular CSS/SCSS organization',
        'Optimized asset loading and bundling',
        'Progressive enhancement strategy',
        'Clean code structure and documentation',
        'Performance optimization techniques',
        'Error handling and user feedback'
      ],
      
      tools: [
        'read_file',      // Read existing configuration
        'write_file',     // Create components and styles
        'list_directory', // Explore project structure
        'edit',           // Modify existing files
        'web_fetch',      // Get external references
        'run_shell_command' // Install dependencies, build
      ]
    };
  }

  /**
   * Get React-specific template
   * @returns {Object} React template object
   */
  getReactTemplate() {
    return {
      keyFeatures: [
        'React components with hooks',
        'State management with Context or Redux',
        'Routing with React Router',
        'Component testing with Jest/Testing Library',
        'Build optimization with Vite or Webpack',
        'TypeScript support for type safety',
        'Modern React patterns and best practices'
      ],
      
      designApproach: [
        'Atomic design methodology',
        'Reusable component library',
        'Styled-components or CSS modules',
        'Responsive design with breakpoints',
        'Accessibility with ARIA attributes',
        'Performance optimization with React.memo',
        'Error boundaries for error handling'
      ],
      
      structure: [
        'src/components/ for reusable components',
        'src/pages/ for route components',
        'src/hooks/ for custom hooks',
        'src/utils/ for helper functions',
        'src/styles/ for global styles',
        'src/assets/ for images and fonts',
        'src/types/ for TypeScript definitions'
      ],
      
      tools: [
        'read_file',      // Read package.json, existing components
        'write_file',     // Create React components
        'list_directory', // Explore src structure
        'edit',           // Modify existing components
        'run_shell_command' // npm install, npm run build
      ]
    };
  }

  /**
   * Get Vue-specific template
   * @returns {Object} Vue template object
   */
  getVueTemplate() {
    return {
      keyFeatures: [
        'Vue 3 with Composition API',
        'Vue Router for navigation',
        'Pinia for state management',
        'Vite for fast development',
        'TypeScript support',
        'Component testing with Vitest',
        'Modern Vue patterns and best practices'
      ],
      
      designApproach: [
        'Single File Components (SFC)',
        'Scoped CSS for component styles',
        'Vue directives for DOM manipulation',
        'Reactive data with ref() and reactive()',
        'Computed properties for derived state',
        'Watchers for side effects',
        'Vue transitions for animations'
      ],
      
      structure: [
        'src/components/ for reusable components',
        'src/views/ for page components',
        'src/composables/ for composition functions',
        'src/stores/ for Pinia stores',
        'src/router/ for route definitions',
        'src/assets/ for static assets',
        'src/types/ for TypeScript definitions'
      ],
      
      tools: [
        'read_file',      // Read package.json, existing components
        'write_file',     // Create Vue components
        'list_directory', // Explore src structure
        'edit',           // Modify existing components
        'run_shell_command' // npm install, npm run build
      ]
    };
  }

  /**
   * Get vanilla HTML/CSS/JS template
   * @returns {Object} Vanilla template object
   */
  getVanillaTemplate() {
    return {
      keyFeatures: [
        'Semantic HTML5 structure',
        'Modern CSS with Flexbox and Grid',
        'Vanilla JavaScript (ES6+)',
        'CSS custom properties (variables)',
        'Progressive Web App features',
        'Service Worker for offline support',
        'Web APIs integration'
      ],
      
      designApproach: [
        'Mobile-first responsive design',
        'CSS Grid and Flexbox layouts',
        'CSS animations and transitions',
        'Custom CSS properties for theming',
        'Accessible form design',
        'Optimized images and media',
        'Print-friendly styles'
      ],
      
      structure: [
        'index.html for main structure',
        'css/ for stylesheets',
        'js/ for JavaScript modules',
        'assets/ for images and fonts',
        'components/ for reusable HTML/CSS',
        'utils/ for helper functions',
        'config/ for configuration files'
      ],
      
      tools: [
        'read_file',      // Read existing HTML/CSS/JS
        'write_file',     // Create HTML pages and styles
        'list_directory', // Explore project structure
        'edit',           // Modify existing files
        'run_shell_command' // Build tools, image optimization
      ]
    };
  }

  /**
   * Get fullstack web template
   * @returns {Object} Fullstack template object
   */
  getFullstackTemplate() {
    return {
      keyFeatures: [
        'Frontend with modern framework (React/Vue)',
        'Backend API with Node.js/Express',
        'Database integration (SQL/NoSQL)',
        'Authentication and authorization',
        'Real-time features with WebSockets',
        'File upload and media handling',
        'Deployment and CI/CD pipeline'
      ],
      
      designApproach: [
        'API-first development approach',
        'RESTful API design principles',
        'Frontend-backend separation',
        'Database schema design',
        'Security best practices',
        'Error handling and logging',
        'Performance monitoring'
      ],
      
      structure: [
        'frontend/ for client-side code',
        'backend/ for server-side code',
        'shared/ for common types/utilities',
        'database/ for migrations and seeds',
        'docs/ for API documentation',
        'tests/ for test files',
        'deploy/ for deployment configs'
      ],
      
      tools: [
        'read_file',      // Read config files, existing code
        'write_file',     // Create API routes, components
        'list_directory', // Explore project structure
        'edit',           // Modify existing code
        'run_shell_command', // Install deps, run tests
        'web_fetch'       // Get API references
      ]
    };
  }

  /**
   * Get template by type
   * @param {string} type - Template type
   * @returns {Object} Template object
   */
  getTemplate(type = 'standard') {
    return this.templates[type] || this.templates.standard;
  }

  /**
   * Generate project title based on prompt
   * @param {string} prompt - User prompt
   * @returns {string} Generated title
   */
  generateTitle(prompt) {
    // Extract key words from prompt
    const words = prompt.toLowerCase()
      .replace(/[^\w\s]/g, '')
      .split(/\s+/)
      .filter(word => word.length > 2);
    
    // Common project type keywords
    const projectTypes = {
      'website': 'Website',
      'web app': 'Web Application',
      'dashboard': 'Dashboard',
      'portfolio': 'Portfolio',
      'blog': 'Blog',
      'ecommerce': 'E-commerce',
      'landing': 'Landing Page',
      'admin': 'Admin Panel',
      'cms': 'Content Management System',
      'api': 'API'
    };
    
    // Find project type
    for (const [keyword, type] of Object.entries(projectTypes)) {
      if (prompt.toLowerCase().includes(keyword)) {
        return `Building a Modern ${type}`;
      }
    }
    
    // Default title
    return 'Creating a Modern Web Application';
  }

  /**
   * Get tools for specific project type
   * @param {string} type - Project type
   * @returns {Array} Array of tool names
   */
  getToolsForType(type = 'standard') {
    const template = this.getTemplate(type);
    return template.tools || [];
  }

  /**
   * Generate structured prompt
   * @param {string} userPrompt - Original user prompt
   * @param {string} type - Project type
   * @returns {Object} Structured prompt object
   */
  generateStructuredPrompt(userPrompt, type = 'standard') {
    const template = this.getTemplate(type);
    const title = this.generateTitle(userPrompt);
    
    return {
      originalPrompt: userPrompt,
      title,
      keyFeatures: template.keyFeatures,
      designApproach: template.designApproach,
      structure: template.structure,
      tools: template.tools,
      type
    };
  }

  /**
   * Get available template types
   * @returns {Array} Array of template type names
   */
  getAvailableTypes() {
    return Object.keys(this.templates);
  }
}

export default WebTemplates;


