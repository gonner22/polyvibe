/**
 * PolyVibe Project Service
 * 
 * Manages generated projects with organized directory structure
 * and metadata tracking.
 */

import fs from 'fs-extra';
import path from 'path';

/**
 * Project Service Class
 * 
 * Handles project creation, organization, and metadata
 */
export class ProjectService {
  constructor() {
    // Projects will be saved in backend/generated-projects/
    this.baseOutputDir = path.join(process.cwd(), 'generated-projects');
    this.currentProject = null;
    this.projectsMetadata = new Map();
  }

  /**
   * Initialize projects directory
   */
  async initialize() {
    try {
      await fs.ensureDir(this.baseOutputDir);
      console.log(`📁 Projects directory: ${this.baseOutputDir}`);
    } catch (error) {
      console.error('Failed to create projects directory:', error);
      throw error;
    }
  }

  /**
   * Generate project name from user prompt
   * @param {string} prompt - User prompt
   * @returns {string} Project name
   */
  generateProjectName(prompt) {
    // Extract key words and create a kebab-case name
    const cleanPrompt = prompt
      .toLowerCase()
      .replace(/[^\w\s]/g, '')
      .trim()
      .split(/\s+/)
      .filter(word => word.length > 2)
      .slice(0, 4) // Take first 4 meaningful words
      .join('-');
    
    return cleanPrompt || 'project';
  }

  /**
   * Create new project directory
   * @param {string} prompt - User prompt
   * @param {string} sessionId - Session ID
   * @returns {Object} Project info
   */
  async createProject(prompt, sessionId) {
    const projectName = this.generateProjectName(prompt);
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-').split('T')[0];
    const uniqueId = Date.now().toString(36);
    
    // Create unique project directory name
    const projectDirName = `${projectName}-${timestamp}-${uniqueId}`;
    const projectPath = path.join(this.baseOutputDir, projectDirName);
    
    // Create project directory
    await fs.ensureDir(projectPath);
    
    // Create project metadata
    const projectInfo = {
      id: uniqueId,
      name: projectName,
      fullName: projectDirName,
      path: projectPath,
      prompt: prompt,
      sessionId: sessionId,
      createdAt: new Date().toISOString(),
      files: [],
      metadata: {
        type: this.detectProjectType(prompt),
        status: 'in_progress'
      }
    };
    
    // Save metadata
    await this.saveProjectMetadata(projectInfo);
    
    // Set as current project
    this.currentProject = projectInfo;
    this.projectsMetadata.set(uniqueId, projectInfo);
    
    console.log(`📁 Created project: ${projectDirName}`);
    
    return projectInfo;
  }

  /**
   * Detect project type from prompt
   * @param {string} prompt - User prompt
   * @returns {string} Project type
   */
  detectProjectType(prompt) {
    const lowerPrompt = prompt.toLowerCase();
    
    if (lowerPrompt.includes('website') || lowerPrompt.includes('web')) {
      return 'website';
    } else if (lowerPrompt.includes('app') || lowerPrompt.includes('application')) {
      return 'web-app';
    } else if (lowerPrompt.includes('api') || lowerPrompt.includes('backend')) {
      return 'api';
    } else if (lowerPrompt.includes('component')) {
      return 'component';
    }
    
    return 'general';
  }

  /**
   * Save project metadata
   * @param {Object} projectInfo - Project information
   */
  async saveProjectMetadata(projectInfo) {
    const metadataPath = path.join(projectInfo.path, '.polyvibe-metadata.json');
    await fs.writeJson(metadataPath, projectInfo, { spaces: 2 });
  }

  /**
   * Add file to current project
   * @param {string} fileName - File name
   * @param {string} content - File content
   * @param {string} relativePath - Relative path within project
   * @returns {Object} File info
   */
  async addFile(fileName, content, relativePath = '') {
    if (!this.currentProject) {
      throw new Error('No active project');
    }

    const fileDir = path.join(this.currentProject.path, relativePath);
    await fs.ensureDir(fileDir);
    
    const filePath = path.join(fileDir, fileName);
    await fs.writeFile(filePath, content, 'utf8');
    
    const fileInfo = {
      name: fileName,
      path: path.join(relativePath, fileName),
      fullPath: filePath,
      size: content.length,
      createdAt: new Date().toISOString()
    };
    
    this.currentProject.files.push(fileInfo);
    await this.saveProjectMetadata(this.currentProject);
    
    console.log(`📄 Added file: ${path.join(relativePath, fileName)}`);
    
    return fileInfo;
  }

  /**
   * Get current project info
   * @returns {Object|null} Current project or null
   */
  getCurrentProject() {
    return this.currentProject;
  }

  /**
   * Complete current project
   */
  async completeProject() {
    if (!this.currentProject) {
      return;
    }

    this.currentProject.metadata.status = 'completed';
    this.currentProject.completedAt = new Date().toISOString();
    await this.saveProjectMetadata(this.currentProject);
    
    console.log(`✅ Project completed: ${this.currentProject.fullName}`);
    
    return this.currentProject;
  }

  /**
   * List all projects
   * @returns {Array} Array of project info
   */
  async listProjects() {
    try {
      const dirs = await fs.readdir(this.baseOutputDir);
      const projects = [];
      
      for (const dir of dirs) {
        const metadataPath = path.join(this.baseOutputDir, dir, '.polyvibe-metadata.json');
        
        if (await fs.pathExists(metadataPath)) {
          const metadata = await fs.readJson(metadataPath);
          projects.push(metadata);
        }
      }
      
      // Sort by creation date (newest first)
      projects.sort((a, b) => 
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      );
      
      return projects;
    } catch (error) {
      console.error('Failed to list projects:', error);
      return [];
    }
  }

  /**
   * Get project files tree
   * @param {string} projectId - Project ID
   * @returns {Array} Files tree
   */
  async getProjectFiles(projectId) {
    const project = this.projectsMetadata.get(projectId) || 
                    (await this.listProjects()).find(p => p.id === projectId);
    
    if (!project) {
      throw new Error(`Project not found: ${projectId}`);
    }

    return project.files || [];
  }

  /**
   * Find index.html in project (searches common locations recursively)
   * @param {string} projectId - Project ID
   * @returns {Promise<{path: string, needsDevServer: boolean}|null>} Index info or null
   */
  async findIndexHtml(projectId) {
    const project = this.projectsMetadata.get(projectId) || 
                    (await this.listProjects()).find(p => p.id === projectId);
    
    if (!project) {
      return null;
    }

    // Common locations for index.html (priority order)
    const searchPaths = [
      'index.html',                    // Root (preferred for simple projects)
      'public/index.html',             // React/Vue public folder
      'dist/index.html',               // Build output
      'build/index.html',              // Alternative build output
      'src/index.html'                 // Source folder
    ];

    // First try simple paths
    for (const searchPath of searchPaths) {
      const fullPath = path.join(project.path, searchPath);
      
      try {
        await fs.access(fullPath);
        
        // Check if this is a development project that needs a dev server
        const needsDevServer = await this.checkNeedsDevServer(project.path, searchPath);
        
        console.log(`✅ Found index.html at: ${searchPath} (needsDevServer: ${needsDevServer})`);
        return { path: searchPath, needsDevServer };
      } catch (error) {
        // File doesn't exist, try next location
      }
    }

    // If not found in common locations, search recursively (max 2 levels)
    try {
      const findIndexRecursive = async (dir, depth = 0, maxDepth = 2) => {
        if (depth > maxDepth) return null;
        
        const entries = await fs.readdir(dir, { withFileTypes: true });
        
        for (const entry of entries) {
          if (entry.name === 'node_modules' || entry.name.startsWith('.')) continue;
          
          const fullPath = path.join(dir, entry.name);
          
          if (entry.isFile() && entry.name === 'index.html') {
            const relativePath = path.relative(project.path, fullPath);
            return relativePath;
          }
          
          if (entry.isDirectory()) {
            const found = await findIndexRecursive(fullPath, depth + 1, maxDepth);
            if (found) return found;
          }
        }
        
        return null;
      };
      
      const foundPath = await findIndexRecursive(project.path);
      
      if (foundPath) {
        const needsDevServer = await this.checkNeedsDevServer(project.path, foundPath);
        console.log(`✅ Found index.html at: ${foundPath} (needsDevServer: ${needsDevServer}) [recursive search]`);
        return { path: foundPath, needsDevServer };
      }
    } catch (error) {
      console.error('Error in recursive search:', error);
    }

    console.warn(`⚠️ No index.html found in project ${projectId}`);
    return null;
  }

  /**
   * Check if project needs a development server
   * @param {string} projectPath - Full project path
   * @param {string} indexPath - Relative path to index.html
   * @returns {Promise<boolean>} Whether dev server is needed
   */
  async checkNeedsDevServer(projectPath, indexPath) {
    try {
      const fullIndexPath = path.join(projectPath, indexPath);
      const content = await fs.readFile(fullIndexPath, 'utf8');
      
      // Check for signs that this needs a dev server
      const needsDevServer = 
        content.includes('type="module"') ||           // ES6 modules
        content.includes('src="/src/') ||              // Vite-style imports
        content.includes('vite') ||                    // Vite references
        content.includes('.tsx') ||                    // TypeScript React
        content.includes('.jsx');                      // JSX files
      
      // Also check for package.json with dev dependencies OR regular dependencies
      const packageJsonPath = path.join(projectPath, 'package.json');
      try {
        const packageJson = await fs.readFile(packageJsonPath, 'utf8');
        const pkg = JSON.parse(packageJson);
        
        // Check both devDependencies and dependencies
        const allDeps = {
          ...pkg.dependencies,
          ...pkg.devDependencies
        };
        
        if (
          allDeps.vite || 
          allDeps['@vitejs/plugin-react'] ||
          allDeps.webpack ||
          allDeps['webpack-dev-server'] ||
          allDeps['react-scripts'] ||
          allDeps.parcel ||
          allDeps['@parcel/core']
        ) {
          console.log(`📦 Detected bundler in package.json:`, Object.keys(allDeps).filter(k => 
            ['vite', 'webpack', 'react-scripts', 'parcel'].some(bundler => k.includes(bundler))
          ));
          return true;
        }
      } catch (error) {
        // No package.json or can't read it
      }
      
      return needsDevServer;
    } catch (error) {
      return false;
    }
  }

  /**
   * Get project by ID
   * @param {string} projectId - Project ID
   * @returns {Promise<Object|null>} Project object or null
   */
  async getProject(projectId) {
    return this.projectsMetadata.get(projectId) || 
           (await this.listProjects()).find(p => p.id === projectId);
  }

  /**
   * Read file from project
   * @param {string} projectId - Project ID
   * @param {string} filePath - File path relative to project
   * @returns {string} File content
   */
  async readProjectFile(projectId, filePath) {
    const project = this.projectsMetadata.get(projectId) || 
                    (await this.listProjects()).find(p => p.id === projectId);
    
    if (!project) {
      throw new Error(`Project not found: ${projectId}`);
    }

    const fullPath = path.join(project.path, filePath);
    return await fs.readFile(fullPath, 'utf8');
  }
}

// Create singleton instance
export const projectService = new ProjectService();

export default projectService;
