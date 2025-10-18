/**
 * PolyVibe Tool Executor Component
 * 
 * Handles tool execution requests and displays results
 * in a structured format within the chat interface.
 */

import { useEffect } from 'react'
import type { ToolExecution } from '@/types'

interface ToolExecutorProps {
  executions: ToolExecution[]
  onExecutionUpdate?: (execution: ToolExecution) => void
}

/**
 * Tool Executor Component
 * 
 * Manages tool execution lifecycle and displays results
 * Note: This is now a presentational component. The logic is handled by the parent.
 */
export function ToolExecutor({ 
  executions, 
  onExecutionUpdate 
}: ToolExecutorProps) {
  
  useEffect(() => {
    // Notify parent about execution updates
    executions.forEach(execution => {
      if (onExecutionUpdate) {
        onExecutionUpdate(execution)
      }
    })
  }, [executions, onExecutionUpdate])

  // This component doesn't render anything - it's a logic-only component
  // Tool executions are displayed in the StructuredChat component
  return null
}

export default ToolExecutor


