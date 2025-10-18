/**
 * PolyVibe Backend Development Templates
 * 
 * Provides standardized templates and prompts for backend development projects,
 * including APIs, microservices, databases, and server applications.
 */

/**
 * Backend Development Templates Class
 * 
 * Contains templates for different types of backend development projects
 * and provides methods to generate standardized prompts.
 */
export class BackendTemplates {
  constructor() {
    this.templates = {
      standard: this.getStandardTemplate(),
      api: this.getApiTemplate(),
      microservice: this.getMicroserviceTemplate(),
      database: this.getDatabaseTemplate(),
      websocket: this.getWebSocketTemplate(),
      fullstack: this.getFullstackTemplate()
    };
  }

  /**
   * Get standard backend development template
   * @returns {Object} Standard template object
   */
  getStandardTemplate() {
    return {
      keyFeatures: [
        'RESTful API design with proper HTTP methods',
        'Database integration and ORM/ODM',
        'Authentication and authorization system',
        'Input validation and error handling',
        'API documentation with OpenAPI/Swagger',
        'Logging and monitoring',
        'Security best practices and middleware'
      ],
      
      designApproach: [
        'Clean architecture with separation of concerns',
        'Dependency injection and inversion of control',
        'Repository pattern for data access',
        'Middleware for cross-cutting concerns',
        'Configuration management',
        'Environment-specific settings',
        'Code organization and modularity'
      ],
      
      structure: [
        'src/controllers/ for request handling',
        'src/models/ for data models',
        'src/services/ for business logic',
        'src/middleware/ for custom middleware',
        'src/routes/ for route definitions',
        'src/utils/ for helper functions',
        'src/config/ for configuration files'
      ],
      
      tools: [
        'read_file',      // Read package.json, existing code
        'write_file',     // Create API routes, models
        'list_directory', // Explore project structure
        'edit',           // Modify existing code
        'run_shell_command', // Install deps, run tests
        'web_fetch'       // Get API documentation
      ]
    };
  }

  /**
   * Get API-specific template
   * @returns {Object} API template object
   */
  getApiTemplate() {
    return {
      keyFeatures: [
        'RESTful API with proper status codes',
        'JSON request/response handling',
        'API versioning strategy',
        'Rate limiting and throttling',
        'CORS configuration',
        'Request/response validation',
        'API testing with automated tests'
      ],
      
      designApproach: [
        'Resource-based URL design',
        'Consistent error response format',
        'Pagination for large datasets',
        'Filtering and sorting capabilities',
        'API documentation generation',
        'Health check endpoints',
        'Graceful error handling'
      ],
      
      structure: [
        'src/routes/ for API endpoints',
        'src/controllers/ for request handling',
        'src/middleware/ for validation and auth',
        'src/schemas/ for request/response schemas',
        'src/services/ for business logic',
        'src/utils/ for API utilities',
        'tests/ for API testing'
      ],
      
      tools: [
        'read_file',      // Read existing API code
        'write_file',     // Create API endpoints
        'list_directory', // Explore API structure
        'edit',           // Modify existing endpoints
        'run_shell_command', // Install deps, run tests
        'web_fetch'       // Get API references
      ]
    };
  }

  /**
   * Get microservice template
   * @returns {Object} Microservice template object
   */
  getMicroserviceTemplate() {
    return {
      keyFeatures: [
        'Single responsibility principle',
        'Service discovery and registration',
        'Inter-service communication',
        'Distributed logging and tracing',
        'Circuit breaker pattern',
        'Event-driven architecture',
        'Container deployment ready'
      ],
      
      designApproach: [
        'Domain-driven design (DDD)',
        'Event sourcing and CQRS',
        'API Gateway integration',
        'Health checks and monitoring',
        'Graceful shutdown handling',
        'Configuration externalization',
        'Stateless service design'
      ],
      
      structure: [
        'src/domain/ for domain logic',
        'src/infrastructure/ for external concerns',
        'src/application/ for use cases',
        'src/events/ for event handling',
        'src/config/ for service configuration',
        'src/health/ for health checks',
        'docker/ for containerization'
      ],
      
      tools: [
        'read_file',      // Read service configs
        'write_file',     // Create service logic
        'list_directory', // Explore service structure
        'edit',           // Modify existing services
        'run_shell_command', // Build, test, deploy
        'web_fetch'       // Get service patterns
      ]
    };
  }

  /**
   * Get database template
   * @returns {Object} Database template object
   */
  getDatabaseTemplate() {
    return {
      keyFeatures: [
        'Database schema design and migrations',
        'ORM/ODM integration',
        'Connection pooling and optimization',
        'Database indexing strategy',
        'Query optimization',
        'Data validation and constraints',
        'Backup and recovery procedures'
      ],
      
      designApproach: [
        'Normalized database design',
        'Repository pattern implementation',
        'Database transaction management',
        'Connection string configuration',
        'Migration versioning',
        'Seed data management',
        'Performance monitoring'
      ],
      
      structure: [
        'src/models/ for data models',
        'src/repositories/ for data access',
        'migrations/ for schema changes',
        'seeds/ for initial data',
        'src/validators/ for data validation',
        'src/queries/ for complex queries',
        'config/ for database configuration'
      ],
      
      tools: [
        'read_file',      // Read existing schemas
        'write_file',     // Create models and migrations
        'list_directory', // Explore database structure
        'edit',           // Modify existing models
        'run_shell_command', // Run migrations, seeds
        'web_fetch'       // Get database best practices
      ]
    };
  }

  /**
   * Get WebSocket template
   * @returns {Object} WebSocket template object
   */
  getWebSocketTemplate() {
    return {
      keyFeatures: [
        'Real-time bidirectional communication',
        'Connection management and heartbeat',
        'Room-based messaging',
        'Authentication for WebSocket connections',
        'Message broadcasting and targeting',
        'Connection state management',
        'Error handling and reconnection'
      ],
      
      designApproach: [
        'Event-driven message handling',
        'Room and namespace organization',
        'Message validation and sanitization',
        'Connection lifecycle management',
        'Scalable architecture design',
        'Security considerations',
        'Performance optimization'
      ],
      
      structure: [
        'src/socket/ for WebSocket handlers',
        'src/events/ for event definitions',
        'src/middleware/ for socket middleware',
        'src/rooms/ for room management',
        'src/messages/ for message types',
        'src/auth/ for socket authentication',
        'src/utils/ for socket utilities'
      ],
      
      tools: [
        'read_file',      // Read existing socket code
        'write_file',     // Create socket handlers
        'list_directory', // Explore socket structure
        'edit',           // Modify existing handlers
        'run_shell_command', // Install deps, run tests
        'web_fetch'       // Get WebSocket patterns
      ]
    };
  }

  /**
   * Get fullstack backend template
   * @returns {Object} Fullstack template object
   */
  getFullstackTemplate() {
    return {
      keyFeatures: [
        'Complete backend API with all CRUD operations',
        'Database integration with migrations',
        'Authentication and user management',
        'File upload and media handling',
        'Real-time features with WebSockets',
        'API documentation and testing',
        'Deployment and production configuration'
      ],
      
      designApproach: [
        'Full-stack application architecture',
        'API-first development approach',
        'Database design and optimization',
        'Security implementation',
        'Performance monitoring',
        'Error handling and logging',
        'Production deployment strategy'
      ],
      
      structure: [
        'src/api/ for API endpoints',
        'src/models/ for data models',
        'src/services/ for business logic',
        'src/middleware/ for custom middleware',
        'src/utils/ for helper functions',
        'src/config/ for configuration',
        'tests/ for comprehensive testing'
      ],
      
      tools: [
        'read_file',      // Read existing codebase
        'write_file',     // Create API and models
        'list_directory', // Explore project structure
        'edit',           // Modify existing code
        'run_shell_command', // Install deps, run tests
        'web_fetch'       // Get development resources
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
    
    // Common backend project type keywords
    const projectTypes = {
      'api': 'REST API',
      'backend': 'Backend Service',
      'server': 'Server Application',
      'microservice': 'Microservice',
      'database': 'Database System',
      'websocket': 'WebSocket Server',
      'auth': 'Authentication System',
      'admin': 'Admin Backend',
      'cms': 'Content Management Backend',
      'ecommerce': 'E-commerce Backend'
    };
    
    // Find project type
    for (const [keyword, type] of Object.entries(projectTypes)) {
      if (prompt.toLowerCase().includes(keyword)) {
        return `Building a ${type}`;
      }
    }
    
    // Default title
    return 'Creating a Backend Application';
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

export default BackendTemplates;


