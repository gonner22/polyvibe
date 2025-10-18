/**
 * System Prompts for AI-Generated Project Enhancement
 * 
 * Provides carefully crafted prompts to generate contextual
 * Key Features, Design Approach, and Structure sections
 * similar to Base44's dynamic approach.
 */

/**
 * Get system prompt for enhancing user request
 * @param {string} userPrompt - Original user prompt
 * @param {string} projectType - Type of project (web, app, backend, fullstack)
 * @returns {string} System prompt for AI
 */
export function getEnhancementSystemPrompt(userPrompt, projectType) {
  return `You are an expert project planner analyzing a development request. Given the user's request, generate a structured plan with three specific sections.

USER REQUEST: "${userPrompt}"

PROJECT TYPE: ${projectType}

Generate a JSON response with the following structure:
{
  "keyFeatures": [
    "Feature 1 - be specific to the user's request",
    "Feature 2 - focus on what makes this project unique",
    "Feature 3 - include technical capabilities",
    "Feature 4 - mention user experience elements",
    "Feature 5 - add performance or quality aspects"
  ],
  "designApproach": [
    "Approach 1 - architectural decisions",
    "Approach 2 - UI/UX principles if applicable",
    "Approach 3 - code organization strategy",
    "Approach 4 - technology choices",
    "Approach 5 - optimization or best practices"
  ],
  "structure": [
    "Component 1 - main files or modules",
    "Component 2 - supporting files",
    "Component 3 - configuration or setup",
    "Component 4 - additional elements as needed"
  ]
}

RULES:
1. Be SPECIFIC to the user's request - if they ask for "pacman game", mention maze, ghosts, pellets, etc.
2. Use 5-7 items for keyFeatures and designApproach, 4-6 for structure
3. Use action-oriented, descriptive language
4. Focus on what makes THIS project unique
5. Be professional but engaging
6. Return ONLY valid JSON, no other text
7. Make each point concise (1-2 lines max)

Example for "build a web game of pacman":
{
  "keyFeatures": [
    "Classic maze with dots and power pellets",
    "Controllable Pacman with smooth animations",
    "AI-powered ghost enemies with different behaviors",
    "Power-up system for eating ghosts",
    "Score tracking and lives counter",
    "Progressive difficulty and level system"
  ],
  "designApproach": [
    "Canvas-based game rendering for smooth performance",
    "Grid-based movement system",
    "State machine for game logic (playing, power-up, game over)",
    "Neon arcade aesthetic with glowing effects",
    "Responsive controls (keyboard and touch)"
  ],
  "structure": [
    "Main game canvas with rendering loop",
    "Game state management and physics",
    "Character classes (Pacman, Ghosts)",
    "Level data and maze configuration",
    "UI components for score and controls"
  ]
}

Now generate the JSON for the user's request.`;
}

/**
 * Fallback templates if AI generation fails
 */
export const FALLBACK_TEMPLATES = {
  web: {
    keyFeatures: [
      'Fully responsive design that works on all devices',
      'Interactive UI with smooth animations',
      'Modern, clean aesthetic with intuitive navigation',
      'Fast loading times and optimized performance',
      'Cross-browser compatible'
    ],
    designApproach: [
      'Mobile-first responsive layout',
      'Consistent design system',
      'Clear visual hierarchy',
      'Accessibility-focused design',
      'Semantic HTML structure'
    ],
    structure: [
      'HTML structure with semantic elements',
      'CSS styling and responsive layouts',
      'JavaScript for interactivity',
      'Modular code organization'
    ]
  },
  
  app: {
    keyFeatures: [
      'Interactive and dynamic user interface',
      'Real-time data updates',
      'Local storage for data persistence',
      'Intuitive controls and user feedback',
      'Keyboard shortcuts and accessibility'
    ],
    designApproach: [
      'Component-based architecture',
      'Event-driven programming model',
      'Clear separation of UI and logic',
      'Responsive state management',
      'User-friendly error handling'
    ],
    structure: [
      'Modular JavaScript application',
      'Component classes for organization',
      'Local storage API integration',
      'Event listeners and handlers',
      'Styling system'
    ]
  },
  
  backend: {
    keyFeatures: [
      'RESTful API with clear endpoints',
      'Database integration and queries',
      'User authentication and authorization',
      'Input validation and error handling',
      'Secure data transmission'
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
      'Utility modules'
    ]
  },
  
  fullstack: {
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
      'Frontend application with routing',
      'Backend API with Express',
      'Database integration',
      'Authentication middleware',
      'API endpoints and services'
    ]
  }
};

