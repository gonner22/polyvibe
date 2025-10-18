import { useState, useEffect, useCallback, useRef } from 'react'
import type { WebSocketMessage, ConnectionStatus } from '@/types'
import { WS_URL } from '@/lib/constants'

interface UseWebSocketOptions {
  onMessage?: (message: WebSocketMessage) => void
  onConnect?: () => void
  onDisconnect?: () => void
  onError?: (error: Event) => void
}

/**
 * Custom hook for WebSocket connection management
 */
export function useWebSocket(options: UseWebSocketOptions = {}) {
  const [status, setStatus] = useState<ConnectionStatus>('disconnected')
  const wsRef = useRef<WebSocket | null>(null)
  const reconnectTimeoutRef = useRef<NodeJS.Timeout>()
  const reconnectAttempts = useRef(0)
  const maxReconnectAttempts = 5

  const connect = useCallback(() => {
    if (wsRef.current?.readyState === WebSocket.OPEN) {
      return
    }

    setStatus('connecting')
    const ws = new WebSocket(WS_URL)

    ws.onopen = () => {
      console.log('🔌 WebSocket connected')
      setStatus('connected')
      reconnectAttempts.current = 0
      options.onConnect?.()
    }

    ws.onmessage = (event) => {
      try {
        const message: WebSocketMessage = JSON.parse(event.data)
        options.onMessage?.(message)
      } catch (error) {
        console.error('❌ Failed to parse WebSocket message:', error)
      }
    }

    ws.onerror = (error) => {
      console.error('❌ WebSocket error:', error)
      options.onError?.(error)
    }

    ws.onclose = () => {
      console.log('🔌 WebSocket disconnected')
      setStatus('disconnected')
      options.onDisconnect?.()

      // Attempt to reconnect
      if (reconnectAttempts.current < maxReconnectAttempts) {
        reconnectAttempts.current++
        const delay = Math.min(1000 * Math.pow(2, reconnectAttempts.current), 10000)
        console.log(`🔄 Reconnecting in ${delay}ms (attempt ${reconnectAttempts.current})`)
        
        reconnectTimeoutRef.current = setTimeout(() => {
          connect()
        }, delay)
      }
    }

    wsRef.current = ws
  }, [options])

  const disconnect = useCallback(() => {
    if (reconnectTimeoutRef.current) {
      clearTimeout(reconnectTimeoutRef.current)
    }
    if (wsRef.current) {
      wsRef.current.close()
      wsRef.current = null
    }
    setStatus('disconnected')
  }, [])

  const sendMessage = useCallback((message: string) => {
    if (wsRef.current?.readyState === WebSocket.OPEN) {
      wsRef.current.send(message)
      return true
    }
    console.warn('⚠️ WebSocket not connected, cannot send message')
    return false
  }, [])

  useEffect(() => {
    connect()

    return () => {
      disconnect()
    }
  }, [connect, disconnect])

  return {
    status,
    sendMessage,
    connect,
    disconnect,
  }
}


