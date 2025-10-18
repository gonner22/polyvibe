/**
 * Application constants
 */

// API Configuration
export const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001'
export const WS_URL = import.meta.env.VITE_WS_URL || 'ws://localhost:3001'

// Model Configuration
export const DEFAULT_MODEL = import.meta.env.VITE_DEFAULT_MODEL || 'qwen-turbo'

// UI Constants
export const MAX_MESSAGE_LENGTH = 5000
export const FILES_REFRESH_INTERVAL = 3000
export const PREVIEW_REFRESH_INTERVAL = 3000

// Example prompts for landing page
export const EXAMPLE_PROMPTS = [
  'Create a modern todo app with drag and drop',
  'Build a weather dashboard with charts',
  'Make an interactive tic-tac-toe game',
  'Create a markdown editor with live preview',
  'Build a calculator with scientific functions',
  'Make a snake game with score tracking',
]

// Categories for landing page
export const CATEGORIES = [
  'Web Apps',
  'Games',
  'Dashboards',
  'Tools',
  'Animations',
  'APIs',
]

// File type icons
export const FILE_ICONS: Record<string, string> = {
  html: '🌐',
  css: '🎨',
  js: '📜',
  ts: '📘',
  tsx: '⚛️',
  jsx: '⚛️',
  json: '📋',
  md: '📝',
  png: '🖼️',
  jpg: '🖼️',
  jpeg: '🖼️',
  svg: '🎭',
  gif: '🎞️',
  pdf: '📄',
  zip: '📦',
}

// Tool icons
export const TOOL_ICONS: Record<string, string> = {
  write_file: '📝',
  read_file: '📖',
  list_dir: '📁',
  search_files: '🔍',
  run_terminal_cmd: '💻',
  web_search: '🌐',
  save_memory: '💾',
  todo_write: '✅',
}


