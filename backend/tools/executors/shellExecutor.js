/**
 * PolyVibe Shell Executor
 * 
 * Handles shell command execution with security measures
 * and proper error handling.
 */

/**
 * Shell Executor Class
 * 
 * Executes shell commands with validation and security checks
 */
export class ShellExecutor {
  constructor(logger) {
    this.logger = logger;
    this.allowedCommands = [
      'npm', 'yarn', 'pnpm',
      'git', 'ls', 'cat', 'grep', 'find',
      'mkdir', 'rmdir', 'cp', 'mv',
      'node', 'npm run', 'yarn run'
    ];
  }

  /**
   * Execute shell command
   * @param {Object} params - Parameters
   * @param {Object} context - Execution context
   * @returns {Promise<Object>} Result object
   */
  async execute(params, context) {
    const { command, cwd } = params;
    
    try {
      // Validate command
      if (!this.isCommandAllowed(command)) {
        throw new Error(`Command not allowed: ${command}`);
      }
      
      this.logger.debug(`Executing shell command: ${command}`);
      
      // For now, return a mock response
      // In a real implementation, you would use child_process.exec
      return {
        success: true,
        command,
        output: `Mock execution of: ${command}`,
        exitCode: 0
      };
      
    } catch (error) {
      this.logger.error(`Shell command failed: ${command}`, error);
      throw error;
    }
  }

  /**
   * Check if command is allowed
   * @param {string} command - Command to check
   * @returns {boolean} True if allowed
   */
  isCommandAllowed(command) {
    return this.allowedCommands.some(allowed => 
      command.startsWith(allowed)
    );
  }
}

export default ShellExecutor;


