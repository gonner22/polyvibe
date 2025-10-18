import React, { useState } from 'react'
import { ArrowRight, Sparkles, Clock } from 'lucide-react'
import { motion } from 'framer-motion'
import Header from './Header'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { EXAMPLE_PROMPTS, CATEGORIES } from '@/lib/constants'
import { formatRelativeTime } from '@/lib/utils'
import type { Session, ConnectionStatus } from '@/types'

interface LandingPageProps {
  onStartSession: (prompt: string) => void
  recentSessions?: Session[]
  onLoadSession?: (sessionId: string) => void
  onNavigate?: (path: string) => void
  status?: ConnectionStatus
}

/**
 * Landing page component for PolyVibe
 * Provides the main entry point with hero section and input area
 */
export function LandingPage({
  onStartSession,
  recentSessions = [],
  onLoadSession,
  onNavigate,
  status = 'disconnected',
}: LandingPageProps) {
  const [input, setInput] = useState('')

  /**
   * Handle form submission to start a new session
   */
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (input.trim()) {
      onStartSession(input.trim())
    }
  }

  /**
   * Handle clicking on example prompts
   */
  const handleExampleClick = (prompt: string) => {
    setInput(prompt)
  }

  /**
   * Handle category selection
   */
  const handleCategoryClick = (category: string) => {
    setInput(`Help me with ${category.toLowerCase()}`)
  }

  return (
    <div className="min-h-screen flex flex-col bg-gradient-bg">
      <Header
        sessionInfo={undefined}
        status={status}
        onNavigate={onNavigate}
        showModel={false}
      />

      <main className="flex-1 flex flex-col items-center p-8 overflow-y-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="w-full max-w-4xl"
        >
          {/* Hero Section */}
          <div className="text-center mb-12">
            <motion.h1
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.5, delay: 0.1 }}
              className="text-5xl font-bold mb-4 text-gradient-primary"
            >
              What would you code today?
            </motion.h1>
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.5, delay: 0.2 }}
              className="text-xl text-muted-foreground"
            >
              Describe your coding task below or get inspired by our categories
            </motion.p>
          </div>

          {/* Input Form */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.3 }}
          >
            <Card className="mb-12 border-border bg-card/50 backdrop-blur-sm">
              <CardContent className="p-6">
                <form onSubmit={handleSubmit} className="flex flex-col gap-4">
                  <Textarea
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    placeholder="Describe the coding task you want help with..."
                    className="min-h-[120px] resize-none bg-muted border-border text-lg"
                    rows={3}
                  />
                  <Button
                    type="submit"
                    disabled={!input.trim()}
                    size="lg"
                    className="self-end bg-gradient-secondary hover:opacity-90 transition-opacity gap-2 text-lg px-8"
                  >
                    <Sparkles className="w-5 h-5" />
                    Start Coding
                    <ArrowRight className="w-5 h-5" />
                  </Button>
                </form>
              </CardContent>
            </Card>
          </motion.div>

          {/* Categories */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.4 }}
            className="mb-12"
          >
            <h3 className="text-lg font-semibold text-secondary mb-4">
              Categories to get started
            </h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              {CATEGORIES.map((category, index) => (
                <motion.div
                  key={index}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  <Button
                    variant="outline"
                    className="w-full h-auto py-3 bg-muted hover:bg-secondary/10 hover:border-secondary transition-all"
                    onClick={() => handleCategoryClick(category)}
                  >
                    {category}
                  </Button>
                </motion.div>
              ))}
            </div>
          </motion.div>

          {/* Example Prompts */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.5 }}
            className="mb-12"
          >
            <h3 className="text-lg font-semibold text-secondary mb-4">Example prompts</h3>
            <div className="flex flex-col gap-2">
              {EXAMPLE_PROMPTS.map((prompt, index) => (
                <motion.div
                  key={index}
                  whileHover={{ x: 4 }}
                  transition={{ type: 'spring', stiffness: 400 }}
                >
                  <Button
                    variant="outline"
                    className="w-full justify-start h-auto py-4 px-4 bg-card hover:bg-primary/10 hover:border-primary text-left font-normal"
                    onClick={() => handleExampleClick(prompt)}
                  >
                    {prompt}
                  </Button>
                </motion.div>
              ))}
            </div>
          </motion.div>

          {/* Recent Sessions */}
          {recentSessions.length > 0 && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.6 }}
            >
              <h2 className="text-2xl font-bold text-foreground mb-6">Recent Sessions</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {recentSessions.map((session, index) => (
                  <motion.div
                    key={index}
                    whileHover={{ scale: 1.02, y: -2 }}
                    whileTap={{ scale: 0.98 }}
                  >
                    <Card
                      className="cursor-pointer hover:border-secondary transition-all bg-card/50 backdrop-blur-sm"
                      onClick={() => onLoadSession?.(session.id)}
                    >
                      <CardContent className="p-6">
                        <div className="flex gap-4">
                          <div className="w-12 h-12 bg-gradient-primary rounded-lg flex items-center justify-center flex-shrink-0">
                            <span className="text-2xl">💻</span>
                          </div>
                          <div className="flex-1 min-w-0">
                            <h4 className="font-semibold text-foreground mb-1 truncate">
                              {session.title || 'Coding Session'}
                            </h4>
                            <p className="text-sm text-muted-foreground mb-2 line-clamp-2">
                              {session.description || 'Previous coding session'}
                            </p>
                            <Badge variant="secondary" className="gap-1">
                              <Clock className="w-3 h-3" />
                              {formatRelativeTime(session.createdAt)}
                            </Badge>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  </motion.div>
                ))}
              </div>
            </motion.div>
          )}
        </motion.div>
      </main>
    </div>
  )
}

export default LandingPage


