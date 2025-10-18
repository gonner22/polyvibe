# PolyVibe Tools List

## Overview
This document provides a comprehensive list of all available tools in the PolyVibe system, organized by category and functionality.

## Tool Categories

### 📁 File System Tools

| Tool Name | Display Name | Description | Parameters | Cache TTL |
|-----------|--------------|-------------|------------|-----------|
| `read_file` | ReadFile | Read content from a file | `path` (string) | 10 minutes |
| `write_file` | WriteFile | Write content to a file | `path` (string), `content` (string) | No cache |
| `edit_file` | EditFile | Modify existing file content | `path` (string), `changes` (object) | No cache |
| `list_directory` | ListDirectory | List directory contents | `path` (string), `ignore` (array) | 5 minutes |
| `grep_search` | GrepSearch | Search patterns in files | `pattern` (string), `path` (string) | 5 minutes |
| `glob_search` | GlobSearch | Find files by pattern | `pattern` (string), `path` (string) | 5 minutes |
| `read_many_files` | ReadManyFiles | Read multiple files | `paths` (array) | 10 minutes |

### 🌐 Web Tools

| Tool Name | Display Name | Description | Parameters | Cache TTL |
|-----------|--------------|-------------|------------|-----------|
| `web_fetch` | WebFetch | Fetch content from URL | `url` (string) | 30 minutes |
| `web_search` | WebSearch | Perform web search | `query` (string), `limit` (number) | 30 minutes |

### 🌦️ Weather Tools

| Tool Name | Display Name | Description | Parameters | Cache TTL |
|-----------|--------------|-------------|------------|-----------|
| `get_weather` | GetWeather | Get current weather for a location | `location` (string), `units` (string) | 30 minutes |
| `get_forecast` | GetForecast | Get weather forecast for a location | `location` (string), `days` (number), `units` (string) | 60 minutes |

### ⚙️ System Tools

| Tool Name | Display Name | Description | Parameters | Cache TTL |
|-----------|--------------|-------------|------------|-----------|
| `run_shell_command` | RunShellCommand | Execute shell command | `command` (string), `cwd` (string) | No cache |
| `memory_operation` | MemoryOperation | Memory management | `operation` (string), `key` (string) | No cache |

## Tool Usage Examples

### File System Tools

#### Read File
```javascript
await toolRegistry.executeTool('read_file', {
  path: 'package.json'
}, context);
```

#### Write File
```javascript
await toolRegistry.executeTool('write_file', {
  path: 'src/components/NewComponent.jsx',
  content: 'import React from "react";\n\nexport default function NewComponent() {\n  return <div>Hello World</div>;\n}'
}, context);
```

#### List Directory
```javascript
await toolRegistry.executeTool('list_directory', {
  path: 'src/components/',
  ignore: ['*.test.js', '*.spec.js']
}, context);
```

#### Grep Search
```javascript
await toolRegistry.executeTool('grep_search', {
  pattern: 'useState',
  path: 'src/'
}, context);
```

### Web Tools

#### Web Fetch
```javascript
await toolRegistry.executeTool('web_fetch', {
  url: 'https://api.github.com/repos/facebook/react'
}, context);
```

#### Web Search
```javascript
await toolRegistry.executeTool('web_search', {
  query: 'React hooks best practices 2024',
  limit: 10
}, context);
```

### System Tools

#### Run Shell Command
```javascript
await toolRegistry.executeTool('run_shell_command', {
  command: 'npm install',
  cwd: '/path/to/project'
}, context);
```

## Tool Configuration

### Cache Configuration
```javascript
const cacheConfig = {
  defaultTTL: 300000, // 5 minutes
  maxSize: 100,       // Maximum cache entries
  cleanupInterval: 600000 // 10 minutes
};
```

### Logging Configuration
```javascript
const loggingConfig = {
  level: 'INFO', // DEBUG, INFO, WARN, ERROR
  enableFileLogging: true,
  enableConsoleLogging: true,
  logRotation: {
    maxSize: '10MB',
    maxFiles: 5
  }
};
```

## Security Considerations

### File Operations
- All file paths are validated and sanitized
- Operations are restricted to the project directory
- Sensitive files (like .env) are protected

### Shell Commands
- Commands are validated against a whitelist
- Dangerous commands require user confirmation
- Output is sanitized before display

### Web Operations
- URLs are validated and sanitized
- Rate limiting prevents abuse
- Content is filtered for malicious content

## Performance Metrics

### Tool Execution Times
- `read_file`: ~50ms average
- `write_file`: ~100ms average
- `list_directory`: ~200ms average
- `grep_search`: ~500ms average
- `web_fetch`: ~1000ms average
- `web_search`: ~2000ms average

### Cache Hit Rates
- File operations: ~80% hit rate
- Web operations: ~60% hit rate
- System operations: ~0% hit rate (not cached)

## Tool Dependencies

### Required Dependencies
- `@qwen-code/qwen-code-core`: Core tool functionality
- `fs-extra`: Enhanced file system operations
- `glob`: Pattern matching for file searches
- `node-fetch`: Web request functionality

### Optional Dependencies
- `chokidar`: File watching (for development)
- `compression`: Log compression
- `rotating-file-stream`: Log rotation

## Extension Points

### Adding New Tools
1. Create tool executor in `executors/`
2. Register tool in `toolRegistry.js`
3. Add validation schema
4. Update this documentation
5. Add tests

### Custom Tool Categories
1. Define category in `toolCategories.js`
2. Create specialized executor
3. Add category-specific templates
4. Update configuration

## Troubleshooting

### Common Issues

#### Tool Not Found
```
Error: Tool 'unknown_tool' not found
Solution: Check tool registration in toolRegistry.js
```

#### Permission Denied
```
Error: EACCES: permission denied
Solution: Check file permissions and project directory access
```

#### Cache Issues
```
Error: Cache entry expired
Solution: Clear cache or adjust TTL settings
```

#### Network Timeout
```
Error: Request timeout
Solution: Check network connectivity and increase timeout
```

### Debug Mode
Enable debug logging to get detailed tool execution information:
```javascript
config.setLogLevel('DEBUG');
```

## Future Enhancements

### Planned Tools
- [ ] `git_operations` - Git repository management
- [ ] `docker_operations` - Docker container management
- [ ] `database_operations` - Database queries and management
- [ ] `image_processing` - Image manipulation and optimization
- [ ] `code_analysis` - Static code analysis

### Performance Improvements
- [ ] Parallel tool execution
- [ ] Smart caching strategies
- [ ] Tool execution optimization
- [ ] Memory usage optimization

### User Experience
- [ ] Visual tool execution dashboard
- [ ] Tool performance analytics
- [ ] Interactive tool configuration
- [ ] Tool usage recommendations


