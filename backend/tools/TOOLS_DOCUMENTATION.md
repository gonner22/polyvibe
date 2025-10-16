# PolyVibe Tools System Documentation

## Overview

The PolyVibe Tools System is a modular, extensible framework for managing and executing various development tools within the PolyVibe application. It provides a centralized way to handle file operations, web requests, shell commands, and other development tasks.

## Architecture

```
backend/
├── tools/              # Tools system (this directory)
│   ├── registry/       # Tool registration and management
│   ├── executors/      # Specialized tool executors
│   ├── templates/      # Project templates and prompts
│   ├── utils/          # Utility functions
│   ├── cache/          # Caching system
│   └── logging/        # Logging system
├── logs/               # Application logs
│   ├── tools/          # Tool execution logs
│   ├── sessions/       # Session logs
│   └── errors/         # Error logs
├── config/             # Configuration files
└── server.js           # Main server file
```

## Core Components

### 1. Tool Registry (`registry/`)
- **Purpose**: Central registration and management of all available tools
- **Files**: 
  - `toolRegistry.js` - Main registry class
  - `toolCategories.js` - Tool categorization
  - `toolSchemas.js` - Validation schemas

### 2. Tool Executors (`executors/`)
- **Purpose**: Specialized executors for different tool categories
- **Files**:
  - `fileSystemExecutor.js` - File operations
  - `shellExecutor.js` - Shell commands
  - `webExecutor.js` - Web requests and searches
  - `memoryExecutor.js` - Memory operations
  - `weatherExecutor.js` - Weather data operations

### 3. Templates (`templates/`)
- **Purpose**: Standardized templates for different project types
- **Files**:
  - `webTemplates.js` - Web development templates
  - `backendTemplates.js` - Backend development templates
  - `commonTemplates.js` - Shared templates

### 4. Cache System (`cache/`)
- **Purpose**: Intelligent caching for tool results
- **Features**:
  - Configurable TTL (Time To Live)
  - Size limits
  - Automatic cleanup
  - Tool-specific caching strategies

### 5. Logging System (`logging/`)
- **Purpose**: Comprehensive logging with user-configurable levels
- **Features**:
  - Multiple log levels (DEBUG, INFO, WARN, ERROR)
  - Structured logging
  - File rotation
  - Session-based logging

## Tool Categories

### File System Tools
- `read_file` - Read file contents
- `write_file` - Write/create files
- `edit_file` - Modify existing files
- `list_directory` - List directory contents
- `grep_search` - Search patterns in files
- `glob_search` - Find files by pattern

### Web Tools
- `web_fetch` - Fetch content from URLs
- `web_search` - Perform web searches

### Weather Tools
- `get_weather` - Get current weather for a location
- `get_forecast` - Get weather forecast for a location

### System Tools
- `run_shell_command` - Execute shell commands
- `memory_operation` - Memory management

## Configuration

### User Configuration
Users can configure:
- Log levels (DEBUG, INFO, WARN, ERROR)
- Cache TTL settings
- Tool execution timeouts
- Output verbosity

### Tool Configuration
Each tool can have:
- Custom parameters
- Validation rules
- Execution timeouts
- Caching strategies

## Security Considerations

- All file operations are sandboxed to the project directory
- Shell commands require user confirmation for sensitive operations
- Web requests are rate-limited and validated
- Tool parameters are sanitized before execution

## Performance Features

- Intelligent caching reduces redundant operations
- Asynchronous execution prevents UI blocking
- Configurable timeouts prevent hanging operations
- Resource usage monitoring and limits

## Extension Points

The system is designed to be easily extensible:
- New tool categories can be added
- Custom executors can be implemented
- Additional templates can be created
- Logging formats can be customized

## Usage Examples

### Basic Tool Execution
```javascript
const result = await toolRegistry.executeTool('read_file', {
  path: 'package.json'
}, context);
```

### Cached Tool Execution
```javascript
const result = await toolRegistry.executeTool('list_directory', {
  path: 'src/'
}, context, { useCache: true });
```

### Weather Tool Usage
```javascript
// Get current weather
const weather = await toolRegistry.executeTool('get_weather', {
  location: 'New York'
}, context);

// Get weather forecast
const forecast = await toolRegistry.executeTool('get_forecast', {
  location: 'London',
  days: 5
}, context);
```

## Maintenance

### Adding New Tools
1. Create tool executor in `executors/`
2. Register tool in `toolRegistry.js`
3. Add validation schema
4. Update documentation
5. Add tests

### Updating Templates
1. Modify template files in `templates/`
2. Update tool lists
3. Test with sample projects
4. Update documentation

## Troubleshooting

### Common Issues
- **Tool not found**: Check tool registration
- **Permission denied**: Verify file permissions
- **Timeout errors**: Check network connectivity
- **Cache issues**: Clear cache or adjust TTL

### Debug Mode
Enable debug logging to get detailed information about tool execution:
```javascript
config.setLogLevel('DEBUG');
```

## Future Enhancements

- [ ] Plugin system for third-party tools
- [ ] Visual tool execution dashboard
- [ ] Tool performance analytics
- [ ] Automated tool testing
- [ ] Tool dependency management
