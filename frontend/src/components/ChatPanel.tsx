import React, { useState, useRef, useEffect } from 'react'
import { MessageSquare, Send, Trash2, Loader2, Palette, MessageCircle } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { ScrollArea } from '@/components/ui/scroll-area'
import { cn } from '@/lib/utils'
import type { Message } from '@/types'

interface ChatPanelProps {
  messages: Message[]
  onSendMessage: (message: string) => void
  isLoading: boolean
  isConnected: boolean
  onClearChat: () => void
}

/**
 * Chat panel component for the workspace
 * Handles message display, input, and chat functionality
 */
export function ChatPanel({
  messages,
  onSendMessage,
  isLoading,
  isConnected,
  onClearChat,
}: ChatPanelProps) {
  const [input, setInput] = useState('')
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLTextAreaElement>(null)

  // Auto-scroll to bottom when new messages arrive
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  // Focus input when component mounts
  useEffect(() => {
    inputRef.current?.focus()
  }, [])

  /**
   * Handle form submission
   */
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (input.trim() && !isLoading && isConnected) {
      onSendMessage(input.trim())
      setInput('')
    }
  }

  /**
   * Handle keyboard shortcuts
   */
  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSubmit(e)
    }
  }

  return (
    <Card className="h-full flex flex-col overflow-hidden bg-card border-border">
      <CardHeader className="border-b border-border bg-background/50 pb-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <MessageSquare className="w-5 h-5 text-secondary" />
            <CardTitle className="text-lg">Chat with Qwen Code</CardTitle>
          </div>

          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={onClearChat}
              disabled={messages.length === 0}
              className="gap-2"
            >
              <Trash2 className="w-3 h-3" />
              Clear
            </Button>
          </div>
        </div>
      </CardHeader>

      <CardContent className="flex-1 overflow-hidden p-0">
        <ScrollArea className="h-full p-4 scrollbar-thin">
          {messages.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center gap-4 text-muted-foreground text-center px-4">
              <MessageSquare className="w-16 h-16 opacity-50" />
              <div>
                <h4 className="text-lg font-medium text-foreground mb-1">Ready to code!</h4>
                <p className="text-sm max-w-xs">
                  Start a conversation with Qwen Code to get help with your coding tasks.
                </p>
              </div>
            </div>
          ) : (
            <div className="flex flex-col gap-4">
              {messages.map((message, index) => (
                <div
                  key={index}
                  className={cn(
                    'flex',
                    message.role === 'user' ? 'justify-end' : 'justify-start'
                  )}
                >
                  <div
                    className={cn(
                      'max-w-[75%] rounded-2xl px-4 py-3 shadow-md transition-all animate-slideIn',
                      message.role === 'user'
                        ? 'bg-gradient-primary text-white rounded-br-sm'
                        : 'bg-card text-foreground border border-border rounded-bl-sm'
                    )}
                  >
                    <div className="whitespace-pre-wrap break-words leading-relaxed text-sm">
                      {message.content || (message.role === 'assistant' ? (
                        <span className="flex items-center gap-2 text-muted-foreground">
                          <Loader2 className="w-4 h-4 animate-spin" />
                          Thinking...
                        </span>
                      ) : '')}
                    </div>
                  </div>
                </div>
              ))}
              <div ref={messagesEndRef} />
            </div>
          )}
        </ScrollArea>
      </CardContent>

      <div className="p-4 border-t border-border bg-background/50">
        <form onSubmit={handleSubmit} className="flex flex-col gap-2">
          <Textarea
            ref={inputRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Ask Qwen Code anything..."
            disabled={!isConnected || isLoading}
            rows={2}
            className={cn(
              "resize-none bg-muted border-border focus:border-secondary",
              "focus-visible:ring-secondary transition-all"
            )}
          />
          <div className="flex justify-end">
            <Button
              type="submit"
              disabled={!input.trim() || !isConnected || isLoading}
              className="bg-gradient-secondary hover:opacity-90 transition-opacity gap-2"
            >
              {isLoading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Generating...
                </>
              ) : (
                <>
                  <Send className="w-4 h-4" />
                  Send
                </>
              )}
            </Button>
          </div>
        </form>
      </div>
    </Card>
  )
}

export default ChatPanel

