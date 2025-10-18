/**
 * PolyVibe Structured Chat Component - Base44 Style
 * 
 * Displays structured chat format with enhanced prompts,
 * progress bullets, and completion messages in Base44 style.
 */

import { Target, Loader2, CheckCircle2 } from 'lucide-react'
import { Card } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { ScrollArea } from '@/components/ui/scroll-area'
import type { Message } from '@/types'

interface EnhancedPrompt {
  original: string
  enhanced: string
  type: string
}

interface StructuredChatProps {
  messages: Message[]
  isLoading: boolean
  enhancedPrompt?: EnhancedPrompt
  progressSteps?: string[]
}

/**
 * Structured Chat Component - Base44 Style
 * 
 * Renders the structured chat format with enhanced prompts and progress bullets
 */
export function StructuredChat({ 
  messages, 
  isLoading,
  enhancedPrompt,
  progressSteps = []
}: StructuredChatProps) {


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
            {/* Show enhanced prompt in Base44 style - only the structured content */}
            {enhancedPrompt && (
              <Card className="p-6 border-primary/30 bg-gradient-to-br from-card to-primary/5 animate-slideIn">
                <div className="flex items-center gap-3 mb-4 pb-3 border-b border-border/50">
                  <div className="w-10 h-10 bg-gradient-primary rounded-lg flex items-center justify-center">
                    <Target className="w-5 h-5 text-white" />
                  </div>
                  <h3 className="text-lg font-semibold text-foreground">Project Plan</h3>
                  <Badge variant="secondary" className="ml-auto">{enhancedPrompt.type}</Badge>
                </div>
                
                <div className="prose prose-sm max-w-none text-foreground">
                  <div className="whitespace-pre-wrap font-mono text-sm leading-relaxed">
                    {enhancedPrompt.enhanced}
                  </div>
                </div>
              </Card>
            )}

            {/* Show progress steps in Base44 bullet style */}
            {progressSteps.length > 0 && (
              <Card className="p-6 border-secondary/30 bg-gradient-to-br from-card to-secondary/5 animate-slideIn">
                <div className="flex items-center gap-3 mb-4 pb-3 border-b border-border/50">
                  <div className="w-10 h-10 bg-gradient-secondary rounded-lg flex items-center justify-center">
                    <CheckCircle2 className="w-5 h-5 text-white" />
                  </div>
                  <h3 className="text-lg font-semibold text-foreground">Let me build this for you:</h3>
                </div>
                
                <div className="space-y-3">
                  {progressSteps.map((step, index) => {
                    const isCompletion = step.includes('✅ Application completed successfully!');
                    return (
                      <div key={index} className={`flex items-center gap-3 ${isCompletion ? 'p-4 bg-green-50 border border-green-200 rounded-lg' : ''}`}>
                        <div className={`w-6 h-6 rounded-full flex items-center justify-center flex-shrink-0 ${isCompletion ? 'bg-green-600' : 'bg-green-500'}`}>
                          <CheckCircle2 className="w-4 h-4 text-white" />
                        </div>
                        <span className={`font-medium ${isCompletion ? 'text-green-800 font-semibold' : 'text-foreground'}`}>
                          {step}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </Card>
            )}

            {/* Show user messages - simplified */}
            {messages.filter(m => m.role === 'user').map((message, index) => (
              <Card key={`user-${index}`} className="p-4 border-primary/30 bg-gradient-to-br from-card to-primary/5 animate-slideIn">
                <div className="flex items-center gap-2 mb-2">
                  <div className="w-8 h-8 bg-gradient-primary rounded-full flex items-center justify-center">
                    <Target className="w-4 h-4 text-white" />
                  </div>
                  <h4 className="font-semibold text-foreground">Your Request</h4>
                </div>
                <p className="text-foreground leading-relaxed text-sm">{message.content}</p>
              </Card>
            ))}

            {/* Hide assistant responses - no mostrar las respuestas largas */}

            {isLoading && (
              <Card className="p-4 border-primary/30">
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

