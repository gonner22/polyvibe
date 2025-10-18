/**
 * PolyVibe Structured Chat Component
 * 
 * Displays the structured chat format with improved prompts,
 * tool execution feedback, and completion messages.
 */

import React from 'react'
import { User, Target, Wrench, PartyPopper, Loader2, CheckCircle2, XCircle } from 'lucide-react'
import { Card } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import { ScrollArea } from '@/components/ui/scroll-area'
import { cn } from '@/lib/utils'
import { TOOL_ICONS } from '@/lib/constants'
import type { Message, ToolExecution } from '@/types'

interface StructuredChatProps {
  messages: Message[]
  toolExecutions?: ToolExecution[]
  isLoading: boolean
}

/**
 * Structured Chat Component
 * 
 * Renders the structured chat format with tool execution feedback
 */
export function StructuredChat({ 
  messages, 
  toolExecutions = [],
  isLoading 
}: StructuredChatProps) {

  /**
   * Render user prompt message
   */
  const renderUserPrompt = (message: Message, index: number) => {
    return (
      <Card
        key={`user-${index}`}
        className="p-6 border-primary/30 bg-gradient-to-br from-card to-primary/5 animate-slideIn"
      >
        <div className="flex items-center gap-3 mb-3 pb-3 border-b border-border/50">
          <div className="w-10 h-10 bg-gradient-primary rounded-lg flex items-center justify-center">
            <User className="w-5 h-5 text-white" />
          </div>
          <h3 className="text-lg font-semibold text-foreground">Your Request</h3>
        </div>
        <p className="text-foreground leading-relaxed">{message.content}</p>
      </Card>
    )
  }

  /**
   * Render tool executions section
   */
  const renderToolExecutions = () => {
    if (toolExecutions.length === 0) return null

    return (
      <Card className="p-6 border-secondary/30 bg-gradient-to-br from-card to-secondary/5 animate-slideIn">
        <div className="flex items-center gap-3 mb-4 pb-3 border-b border-border/50">
          <div className="w-10 h-10 bg-gradient-secondary rounded-lg flex items-center justify-center">
            <Wrench className="w-5 h-5 text-white" />
          </div>
          <h3 className="text-lg font-semibold text-foreground">Building Your Project</h3>
        </div>

        <div className="flex flex-col gap-3">
          {toolExecutions.map((execution, idx) => (
            <div
              key={idx}
              className={cn(
                "p-4 rounded-lg border transition-all",
                "bg-muted/50 border-muted"
              )}
            >
              <div className="flex items-center gap-3 mb-2">
                <span className="text-2xl">
                  {TOOL_ICONS[execution.name] || '🔧'}
                </span>
                <span className="font-medium text-foreground flex-1">
                  {execution.name}
                </span>
                <Badge
                  variant={
                    execution.status === 'completed'
                      ? 'default'
                      : execution.status === 'error'
                      ? 'destructive'
                      : 'secondary'
                  }
                  className="gap-1"
                >
                  {execution.status === 'executing' && (
                    <>
                      <Loader2 className="w-3 h-3 animate-spin" />
                      Executing
                    </>
                  )}
                  {execution.status === 'completed' && (
                    <>
                      <CheckCircle2 className="w-3 h-3" />
                      Completed
                    </>
                  )}
                  {execution.status === 'error' && (
                    <>
                      <XCircle className="w-3 h-3" />
                      Error
                    </>
                  )}
                </Badge>
              </div>

              {execution.result && (
                <div className="mt-2 p-3 bg-background/50 rounded border border-border">
                  <pre className="text-xs text-muted-foreground font-mono whitespace-pre-wrap break-words">
                    {typeof execution.result === 'string' 
                      ? execution.result 
                      : JSON.stringify(execution.result, null, 2)}
                  </pre>
                </div>
              )}

              {execution.error && (
                <div className="mt-2 p-3 bg-destructive/10 rounded border border-destructive/30">
                  <pre className="text-xs text-destructive font-mono whitespace-pre-wrap break-words">
                    {execution.error}
                  </pre>
                </div>
              )}
            </div>
          ))}
        </div>
      </Card>
    )
  }

  /**
   * Render assistant response
   */
  const renderAssistantMessage = (message: Message, index: number) => {
    return (
      <Card
        key={`assistant-${index}`}
        className="p-6 border-border bg-card animate-slideIn"
      >
        <div className="flex items-center gap-3 mb-3 pb-3 border-b border-border/50">
          <div className="w-10 h-10 bg-gradient-secondary rounded-lg flex items-center justify-center">
            <Target className="w-5 h-5 text-white" />
          </div>
          <h3 className="text-lg font-semibold text-foreground">Qwen Response</h3>
        </div>
        <p className="text-foreground leading-relaxed whitespace-pre-wrap">{message.content}</p>
      </Card>
    )
  }

  return (
    <ScrollArea className="h-full scrollbar-thin">
      <div className="p-6 flex flex-col gap-4">
        {messages.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center gap-4 text-muted-foreground text-center py-20">
            <Target className="w-20 h-20 opacity-50" />
            <div>
              <h4 className="text-2xl font-semibold text-foreground mb-2">Ready to build!</h4>
              <p className="text-base max-w-md">
                Describe your project and I'll create it step by step with detailed feedback.
              </p>
            </div>
          </div>
        ) : (
          <>
            {messages.map((message, index) => {
              if (message.role === 'user') {
                return renderUserPrompt(message, index)
              } else {
                return renderAssistantMessage(message, index)
              }
            })}
            
            {toolExecutions.length > 0 && renderToolExecutions()}

            {isLoading && (
              <Card className="p-6 border-primary/30 bg-gradient-to-br from-card to-primary/5">
                <div className="flex items-center justify-center gap-3 text-muted-foreground">
                  <Loader2 className="w-5 h-5 animate-spin text-primary" />
                  <span className="font-medium">Building your project...</span>
                </div>
              </Card>
            )}
          </>
        )}
      </div>
    </ScrollArea>
  )
}

export default StructuredChat

