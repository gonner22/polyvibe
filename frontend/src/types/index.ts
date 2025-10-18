/**
 * Core type definitions for PolyVibe
 */

export interface Message {
  id: string
  role: 'user' | 'assistant'
  content: string
  timestamp: string
}

export interface Project {
  id: string
  name: string
  path: string
  fullName: string
  sessionId: string
  createdAt: string
}

export interface FileInfo {
  name: string
  path: string
  size: number
  createdAt: string
  updatedAt: string
  content?: string
}

export interface ToolExecution {
  id: string
  name: string
  status: 'executing' | 'completed' | 'error'
  args?: Record<string, any>
  result?: string
  error?: string
  timestamp: string
}

export interface Session {
  id: string
  prompt: string
  title: string
  description: string
  createdAt: string
  lastUpdated: string
  projectId?: string
}

export interface WebSocketMessage {
  type: 'chunk' | 'project-created' | 'file-created' | 'tool-executing' | 'tool-completed' | 'tool-error' | 'complete'
  text?: string
  project?: Project
  file?: FileInfo
  toolName?: string
  args?: Record<string, any>
  result?: string
  error?: string
}

export type ConnectionStatus = 'connected' | 'disconnected' | 'connecting'

export interface AppConfig {
  apiUrl: string
  wsUrl: string
  model: string
}


