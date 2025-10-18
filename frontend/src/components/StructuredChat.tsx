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
            {/* Show user request first */}
            {messages.filter(m => m.role === 'user').map((message, index) => (
              <Card key={`user-${index}`} className="p-4 border-primary/30 bg-gradient-to-br from-card to-primary/5 animate-slideIn">
                <div className="flex items-center gap-2 mb-2">
                  <div className="w-8 h-8 bg-gradient-primary rounded-full flex items-center justify-center">
                    <Target className="w-4 h-4 text-white" />
                  </div>
                  <h4 className="font-semibold text-foreground">You</h4>
                </div>
                <p className="text-foreground leading-relaxed text-sm">{message.content}</p>
              </Card>
            ))}

            {/* Show loading state while AI generates sections */}
            {!enhancedPrompt && messages.length > 0 && isLoading && (
              <Card className="p-6 border-secondary/30 bg-gradient-to-br from-card to-secondary/5 animate-slideIn">
                <div className="flex items-center gap-3">
                  <Loader2 className="w-6 h-6 animate-spin text-secondary" />
                  <div>
                    <h3 className="text-base font-semibold text-foreground">PolyVibe is analyzing your request...</h3>
                    <p className="text-sm text-muted-foreground mt-1">Generating project plan with AI</p>
                  </div>
                </div>
              </Card>
            )}

            {/* Show enhanced prompt in Base44 style - PolyVibe response */}
            {enhancedPrompt && enhancedPrompt.enhanced && (() => {
              // Parse the enhanced prompt to extract sections
              const enhanced = enhancedPrompt.enhanced;
              console.log('🔍 Enhanced prompt content:', enhanced);
              
              const keyFeaturesMatch = enhanced.match(/## Key Features:\n([\s\S]*?)(?=\n## |$)/);
              const designApproachMatch = enhanced.match(/## Design Approach:\n([\s\S]*?)(?=\n## |$)/);
              const structureMatch = enhanced.match(/## Structure:\n([\s\S]*?)(?=\nLet me|$)/);
              
              console.log('🔍 Matches found:', { keyFeaturesMatch, designApproachMatch, structureMatch });
              
              return (
                <Card className="p-6 border-secondary/30 bg-gradient-to-br from-card to-secondary/5 animate-slideIn">
                  <div className="flex items-center gap-3 mb-4 pb-3 border-b border-border/50">
                    <div className="w-10 h-10 bg-gradient-secondary rounded-lg flex items-center justify-center">
                      <CheckCircle2 className="w-5 h-5 text-white" />
                    </div>
                  <h3 className="text-lg font-semibold text-foreground">PolyVibe</h3>
                  <Badge variant="secondary" className="ml-auto">{enhancedPrompt.promptType || 'web'}</Badge>
                </div>
                  
                  <div className="space-y-4 text-foreground">
                    {/* Key Features Section */}
                    {keyFeaturesMatch && (
                      <div>
                        <h4 className="text-base font-semibold mb-2 text-primary">Key Features:</h4>
                        <div className="text-sm leading-relaxed whitespace-pre-wrap pl-2">
                          {keyFeaturesMatch[1].trim()}
                        </div>
                      </div>
                    )}
                    
                    {/* Design Approach Section */}
                    {designApproachMatch && (
                      <div>
                        <h4 className="text-base font-semibold mb-2 text-primary">Design Approach:</h4>
                        <div className="text-sm leading-relaxed whitespace-pre-wrap pl-2">
                          {designApproachMatch[1].trim()}
                        </div>
                      </div>
                    )}
                    
                    {/* Structure Section */}
                    {structureMatch && (
                      <div>
                        <h4 className="text-base font-semibold mb-2 text-primary">Structure:</h4>
                        <div className="text-sm leading-relaxed whitespace-pre-wrap pl-2">
                          {structureMatch[1].trim()}
                        </div>
                      </div>
                    )}
                  </div>
                </Card>
              );
            })()}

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
                  {progressSteps
                    .filter(step => !step.includes('✅ Application completed successfully!'))
                    .map((step, index) => (
                      <div key={index} className="flex items-center gap-3">
                        <div className="w-6 h-6 bg-green-500 rounded-full flex items-center justify-center flex-shrink-0">
                          <CheckCircle2 className="w-4 h-4 text-white" />
                        </div>
                        <span className="font-medium text-foreground">{step}</span>
                      </div>
                    ))}
                </div>
              </Card>
            )}

            {/* Show completion message separately at the end */}
            {progressSteps.some(step => step.includes('✅ Application completed successfully!')) && (
              <Card className="p-6 border-green-300 bg-gradient-to-br from-green-50 to-green-100 animate-slideIn">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-green-600 rounded-full flex items-center justify-center flex-shrink-0">
                    <CheckCircle2 className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-green-900">Application completed successfully!</h3>
                    <p className="text-sm text-green-700 mt-1">Your project is ready to use in the Preview panel.</p>
                  </div>
                </div>
              </Card>
            )}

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

