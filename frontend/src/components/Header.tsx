import React from 'react'
import { Music2, Circle } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { cn } from '@/lib/utils'
import type { ConnectionStatus } from '@/types'

interface HeaderProps {
  sessionInfo?: {
    model?: string
    authType?: string
  }
  status: ConnectionStatus
  onNavigate?: (path: string) => void
  showModel?: boolean
}

/**
 * Header component for PolyVibe application
 * Displays logo, model information, and connection status
 */
export function Header({ 
  sessionInfo, 
  status, 
  onNavigate, 
  showModel = true 
}: HeaderProps) {
  const isConnected = status === 'connected'
  
  return (
    <header className="bg-card border-b border-border px-8 py-4 flex justify-between items-center shadow-md backdrop-blur-sm">
      <div className="flex items-center gap-4">
        <button
          onClick={() => onNavigate?.('/')}
          className="flex items-center gap-3 hover:opacity-80 transition-opacity cursor-pointer"
        >
          <div className="w-8 h-8 bg-gradient-primary rounded-md flex items-center justify-center shadow-lg shadow-primary/30">
            <Music2 className="w-5 h-5 text-white" />
          </div>
          <div className="flex flex-col items-start">
            <h1 className="text-2xl font-bold text-foreground">PolyVibe</h1>
            <span className="text-xs text-muted-foreground">
              Web Interface for Qwen Code
            </span>
          </div>
        </button>
      </div>
      
      <div className="flex items-center gap-4">
        {showModel && sessionInfo?.model && (
          <Badge 
            variant="outline" 
            className="bg-muted border-secondary text-secondary font-medium px-3 py-1"
          >
            {sessionInfo.model}
          </Badge>
        )}
        
        {showModel && (
          <Badge
            variant="outline"
            className={cn(
              "font-medium px-3 py-1 transition-all",
              isConnected
                ? "bg-secondary/10 border-secondary text-secondary"
                : "bg-destructive/10 border-destructive text-destructive animate-pulse"
            )}
          >
            <Circle
              className={cn(
                "w-2 h-2 mr-2 fill-current",
                isConnected ? "text-secondary" : "text-destructive"
              )}
            />
            {isConnected ? 'Connected' : status === 'connecting' ? 'Connecting...' : 'Disconnected'}
          </Badge>
        )}
      </div>
    </header>
  )
}

export default Header


