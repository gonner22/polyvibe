/**
 * PolyVibe File System Executor
 * 
 * Handles all file system operations including reading, writing,
 * listing directories, and searching files.
 */

import fs from 'fs-extra';
import path from 'path';
import glob from 'glob';
import { promisify } from 'util';

const globAsync = promisify(glob);

/**
 * File System Executor Class
 * 
 * Executes file system operations with proper error handling,
 * validation, and security measures.
 */
export class FileSystemExecutor {
  constructor(logger) {
    this.logger = logger;
    this.basePath = process.cwd();
    
    // Allowed file extensions for security
    this.allowedExtensions = [
      '.js', '.jsx', '.ts', '.tsx', '.json', '.md', '.html', '.css', '.scss',
      '.py', '.java', '.cpp', '.c', '.h', '.php', '.rb', '.go', '.rs',
      '.txt', '.yml', '.yaml', '.xml', '.sql'
    ];
    
    // Restricted patterns
    this.restrictedPatterns = [
      '**/.env*',
      '**/node_modules/**',
      '**/.git/**',
      '**/dist/**',
      '**/build/**',
      '**/*.log'
    ];
  }

  /**
   * Validate file path for security
   * @param {string} filePath - Path to validate
   * @returns {boolean} True if path is valid
   */
  validatePath(filePath) {
    try {
      // Resolve path relative to base directory
      const resolvedPath = path.resolve(this.basePath, filePath);
      
      // Check if path is within base directory
      if (!resolvedPath.startsWith(this.basePath)) {
        this.logger.warn(`Path outside base directory: ${filePath}`);
        return false;
      }
      
      // Check for restricted patterns
      for (const pattern of this.restrictedPatterns) {
        if (glob.minimatch(resolvedPath, pattern)) {
          this.logger.warn(`Path matches restricted pattern: ${filePath}`);
          return false;
        }
      }
      
      return true;
    } catch (error) {
      this.logger.error(`Path validation error: ${error.message}`);
      return false;
    }
  }

  /**
   * Validate file extension
   * @param {string} filePath - File path to validate
   * @returns {boolean} True if extension is allowed
   */
  validateExtension(filePath) {
    const ext = path.extname(filePath).toLowerCase();
    return this.allowedExtensions.includes(ext);
  }

  /**
   * Read file content
   * @param {Object} params - Parameters
   * @param {Object} context - Execution context
   * @returns {Promise<Object>} Result object
   */
  async readFile(params, context) {
    const { path: filePath } = params;
    
    try {
      // Validate path
      if (!this.validatePath(filePath)) {
        throw new Error(`Invalid or restricted path: ${filePath}`);
      }
      
      const fullPath = path.resolve(this.basePath, filePath);
      
      // Check if file exists
      if (!await fs.pathExists(fullPath)) {
        throw new Error(`File not found: ${filePath}`);
      }
      
      // Check if it's a file (not directory)
      const stats = await fs.stat(fullPath);
      if (!stats.isFile()) {
        throw new Error(`Path is not a file: ${filePath}`);
      }
      
      // Read file content
      const content = await fs.readFile(fullPath, 'utf8');
      
      this.logger.debug(`File read successfully: ${filePath} (${content.length} chars)`);
      
      return {
        success: true,
        content,
        path: filePath,
        size: content.length,
        type: 'text'
      };
      
    } catch (error) {
      this.logger.error(`Failed to read file ${filePath}:`, error);
      throw error;
    }
  }

  /**
   * Write file content
   * @param {Object} params - Parameters
   * @param {Object} context - Execution context
   * @returns {Promise<Object>} Result object
   */
  async writeFile(params, context) {
    const { path: filePath, content } = params;
    
    try {
      // Validate path
      if (!this.validatePath(filePath)) {
        throw new Error(`Invalid or restricted path: ${filePath}`);
      }
      
      // Validate extension
      if (!this.validateExtension(filePath)) {
        throw new Error(`File extension not allowed: ${path.extname(filePath)}`);
      }
      
      const fullPath = path.resolve(this.basePath, filePath);
      
      // Ensure directory exists
      await fs.ensureDir(path.dirname(fullPath));
      
      // Write file content
      await fs.writeFile(fullPath, content, 'utf8');
      
      this.logger.debug(`File written successfully: ${filePath} (${content.length} chars)`);
      
      return {
        success: true,
        path: filePath,
        size: content.length,
        created: true
      };
      
    } catch (error) {
      this.logger.error(`Failed to write file ${filePath}:`, error);
      throw error;
    }
  }

  /**
   * List directory contents
   * @param {Object} params - Parameters
   * @param {Object} context - Execution context
   * @returns {Promise<Object>} Result object
   */
  async listDirectory(params, context) {
    const { path: dirPath, ignore = [] } = params;
    
    try {
      // Validate path
      if (!this.validatePath(dirPath)) {
        throw new Error(`Invalid or restricted path: ${dirPath}`);
      }
      
      const fullPath = path.resolve(this.basePath, dirPath);
      
      // Check if directory exists
      if (!await fs.pathExists(fullPath)) {
        throw new Error(`Directory not found: ${dirPath}`);
      }
      
      // Check if it's a directory
      const stats = await fs.stat(fullPath);
      if (!stats.isDirectory()) {
        throw new Error(`Path is not a directory: ${dirPath}`);
      }
      
      // Read directory contents
      const items = await fs.readdir(fullPath);
      const result = [];
      
      for (const item of items) {
        const itemPath = path.join(fullPath, item);
        const itemStats = await fs.stat(itemPath);
        
        // Check if item should be ignored
        const shouldIgnore = ignore.some(pattern => {
          return glob.minimatch(item, pattern) || glob.minimatch(itemPath, pattern);
        });
        
        if (!shouldIgnore) {
          result.push({
            name: item,
            type: itemStats.isDirectory() ? 'directory' : 'file',
            size: itemStats.size,
            modified: itemStats.mtime.toISOString()
          });
        }
      }
      
      // Sort: directories first, then alphabetically
      result.sort((a, b) => {
        if (a.type !== b.type) {
          return a.type === 'directory' ? -1 : 1;
        }
        return a.name.localeCompare(b.name);
      });
      
      this.logger.debug(`Directory listed: ${dirPath} (${result.length} items)`);
      
      return {
        success: true,
        path: dirPath,
        items: result,
        count: result.length
      };
      
    } catch (error) {
      this.logger.error(`Failed to list directory ${dirPath}:`, error);
      throw error;
    }
  }

  /**
   * Search for patterns in files
   * @param {Object} params - Parameters
   * @param {Object} context - Execution context
   * @returns {Promise<Object>} Result object
   */
  async grepSearch(params, context) {
    const { pattern, path: searchPath } = params;
    
    try {
      // Validate path
      if (!this.validatePath(searchPath)) {
        throw new Error(`Invalid or restricted path: ${searchPath}`);
      }
      
      const fullPath = path.resolve(this.basePath, searchPath);
      
      // Check if path exists
      if (!await fs.pathExists(fullPath)) {
        throw new Error(`Path not found: ${searchPath}`);
      }
      
      // Create regex from pattern
      let regex;
      try {
        regex = new RegExp(pattern, 'gi');
      } catch (error) {
        throw new Error(`Invalid regex pattern: ${pattern}`);
      }
      
      const results = [];
      
      // Function to search in a file
      const searchInFile = async (filePath) => {
        try {
          const content = await fs.readFile(filePath, 'utf8');
          const lines = content.split('\n');
          
          for (let i = 0; i < lines.length; i++) {
            const line = lines[i];
            const match = regex.exec(line);
            
            if (match) {
              results.push({
                file: path.relative(this.basePath, filePath),
                line: i + 1,
                content: line.trim(),
                match: match[0]
              });
              
              // Reset regex lastIndex for global flag
              regex.lastIndex = 0;
            }
          }
        } catch (error) {
          this.logger.warn(`Failed to search in file ${filePath}: ${error.message}`);
        }
      };
      
      // Get stats to determine if it's a file or directory
      const stats = await fs.stat(fullPath);
      
      if (stats.isFile()) {
        // Search in single file
        await searchInFile(fullPath);
      } else if (stats.isDirectory()) {
        // Search in all files in directory
        const files = await globAsync('**/*', {
          cwd: fullPath,
          nodir: true,
          ignore: this.restrictedPatterns
        });
        
        // Filter by allowed extensions
        const allowedFiles = files.filter(file => {
          const ext = path.extname(file).toLowerCase();
          return this.allowedExtensions.includes(ext);
        });
        
        // Search in each file
        for (const file of allowedFiles) {
          const filePath = path.join(fullPath, file);
          await searchInFile(filePath);
        }
      }
      
      this.logger.debug(`Grep search completed: ${pattern} in ${searchPath} (${results.length} matches)`);
      
      return {
        success: true,
        pattern,
        path: searchPath,
        matches: results,
        count: results.length
      };
      
    } catch (error) {
      this.logger.error(`Failed to search pattern ${pattern} in ${searchPath}:`, error);
      throw error;
    }
  }

  /**
   * Search for files by pattern
   * @param {Object} params - Parameters
   * @param {Object} context - Execution context
   * @returns {Promise<Object>} Result object
   */
  async globSearch(params, context) {
    const { pattern, path: searchPath } = params;
    
    try {
      // Validate path
      if (!this.validatePath(searchPath)) {
        throw new Error(`Invalid or restricted path: ${searchPath}`);
      }
      
      const fullPath = path.resolve(this.basePath, searchPath);
      
      // Check if path exists
      if (!await fs.pathExists(fullPath)) {
        throw new Error(`Path not found: ${searchPath}`);
      }
      
      // Search for files matching pattern
      const files = await globAsync(pattern, {
        cwd: fullPath,
        nodir: true,
        ignore: this.restrictedPatterns
      });
      
      // Filter by allowed extensions
      const allowedFiles = files.filter(file => {
        const ext = path.extname(file).toLowerCase();
        return this.allowedExtensions.includes(ext);
      });
      
      // Get file information
      const results = [];
      for (const file of allowedFiles) {
        const filePath = path.join(fullPath, file);
        try {
          const stats = await fs.stat(filePath);
          results.push({
            file: path.relative(this.basePath, filePath),
            size: stats.size,
            modified: stats.mtime.toISOString()
          });
        } catch (error) {
          this.logger.warn(`Failed to get stats for file ${file}: ${error.message}`);
        }
      }
      
      this.logger.debug(`Glob search completed: ${pattern} in ${searchPath} (${results.length} files)`);
      
      return {
        success: true,
        pattern,
        path: searchPath,
        files: results,
        count: results.length
      };
      
    } catch (error) {
      this.logger.error(`Failed to search pattern ${pattern} in ${searchPath}:`, error);
      throw error;
    }
  }
}

export default FileSystemExecutor;
