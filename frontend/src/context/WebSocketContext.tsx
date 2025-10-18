import React, { createContext, useContext, ReactNode } from 'react'
import { useWebSocket } from '@/hooks/useWebSocket'
import type { WebSocketMessage, ConnectionStatus } from '@/types'

interface WebSocketContextType {
  status: ConnectionStatus
  sendMessage: (message: string) => boolean
  connect: () => void
  disconnect: () => void
}

const WebSocketContext = createContext<WebSocketContextType | undefined>(undefined)

interface WebSocketProviderProps {
  children: ReactNode
  onMessage?: (message: WebSocketMessage) => void
  onConnect?: () => void
  onDisconnect?: () => void
}

/**
 * WebSocket Provider Component
 * Manages WebSocket connection and provides context to children
 */
export function WebSocketProvider({ 
  children, 
  onMessage,
  onConnect,
  onDisconnect 
}: WebSocketProviderProps) {
  const websocket = useWebSocket({
    onMessage,
    onConnect,
    onDisconnect,
  })

  return (
    <WebSocketContext.Provider value={websocket}>
      {children}
    </WebSocketContext.Provider>
  )
}

/**
 * Hook to access WebSocket context
 */
export function useWebSocketContext() {
  const context = useContext(WebSocketContext)
  if (context === undefined) {
    throw new Error('useWebSocketContext must be used within WebSocketProvider')
  }
  return context
}


