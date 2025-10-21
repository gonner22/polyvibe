import { useState, useEffect, useRef } from 'react'
import { flushSync } from 'react-dom'
import { motion } from 'framer-motion'
import Header from './Header'
import { ChatPanel } from './ChatPanel'
import PreviewPanel from './PreviewPanel'
import { WS_URL } from '@/lib/constants'
import type { Message, Project, FileInfo, ToolExecution, ConnectionStatus } from '@/types'

interface WorkspaceProps {
  onBackToLanding: () => void
  initialPrompt?: string
}

/**
 * Workspace component - Main split-view interface
 * Manages chat sessions and displays results in preview panel
 */
export function Workspace({ onBackToLanding, initialPrompt }: WorkspaceProps) {
  const [messages, setMessages] = useState<Message[]>([])
  const [ws, setWs] = useState<WebSocket | null>(null)
  const [status, setStatus] = useState<ConnectionStatus>('disconnected')
  const [isLoading, setIsLoading] = useState(false)
  const [sessionInfo, setSessionInfo] = useState<{ authType?: string; model?: string }>({})
  const [currentOutput, setCurrentOutput] = useState('')
  const [currentProject, setCurrentProject] = useState<Project | null>(null)
  const [selectedFile, setSelectedFile] = useState<FileInfo | null>(null)
  const [toolExecutions, setToolExecutions] = useState<ToolExecution[]>([])
  const [filesCode, setFilesCode] = useState('')
  const [enhancedPrompt, setEnhancedPrompt] = useState<any>(null)
  const [progressSteps, setProgressSteps] = useState<string[]>([])
  const [projectFiles, setProjectFiles] = useState<FileInfo[]>([])
  const [devServerUrl, setDevServerUrl] = useState<string | null>(null)
  const currentResponse = useRef('')

  /**
   * Send message through WebSocket
   */
  const sendMessage = (socket: WebSocket | null, message: string) => {
    if (!socket || isLoading) {
      console.warn('⚠️ Cannot send message:', { socket: !!socket, isLoading })
      return
    }

    const userMessage: Message = {
      id: `user-${Date.now()}`,
      role: 'user',
      content: message,
      timestamp: new Date().toISOString(),
    }

    const assistantPlaceholder: Message = {
      id: `assistant-${Date.now()}`,
      role: 'assistant',
      content: '',
      timestamp: new Date().toISOString(),
    }

    setMessages((prev) => [...prev, userMessage, assistantPlaceholder])
    socket.send(JSON.stringify({ type: 'message', message }))
    setIsLoading(true)
    currentResponse.current = ''
    setCurrentOutput('')
  }

  // Initialize WebSocket connection
  useEffect(() => {
    setStatus('connecting')
    const socket = new WebSocket(`${WS_URL}?session=user1`)

    socket.onopen = () => {
      console.log('✅ WebSocket connected')
      setStatus('connected')
      setWs(socket)
    }

    socket.onmessage = (event) => {
      const data: any = JSON.parse(event.data)

      switch (data.type) {
        case 'ready':
          console.log('✅ Session ready:', data)
          setSessionInfo({
            authType: data.authType,
            model: data.model || 'qwen-turbo'
          })
          
          // Send initial prompt if provided
          if (initialPrompt) {
            setTimeout(() => {
              sendMessage(socket, initialPrompt)
            }, 500)
          }
          break

        case 'chunk':
          if (data.text) {
            currentResponse.current += data.text
            setCurrentOutput(currentResponse.current)
            setMessages((prev) => {
              const newMessages = [...prev]
              const lastIdx = newMessages.length - 1
              if (lastIdx >= 0 && newMessages[lastIdx]?.role === 'assistant') {
                newMessages[lastIdx] = {
                  ...newMessages[lastIdx],
                  content: currentResponse.current,
                }
              }
              return newMessages
            })
          }
          break

        case 'project-created':
          if (data.project) {
            console.log('📁 Project created:', data.project)
            setCurrentProject(data.project)
            // Clear files from previous project
            setProjectFiles([])
          }
          break

        case 'file-created':
          const timestamp = new Date().toISOString()
          console.log(`[${timestamp}] 📄 File created WebSocket event:`, data.file?.name)
          // Add file to project files in real-time
          if (data.file) {
            console.log(`[${timestamp}] ⚡ About to update state with flushSync`)
            // Use flushSync to force immediate update
            flushSync(() => {
              setProjectFiles((prev) => {
                // Check if file already exists, if so update it, otherwise add it
                const existingIndex = prev.findIndex(f => f.path === data.file.path)
                if (existingIndex >= 0) {
                  const updated = [...prev]
                  updated[existingIndex] = data.file
                  console.log(`[${timestamp}] 📝 File updated in array:`, data.file.name, 'Total:', updated.length)
                  return updated
                }
                const newFiles = [...prev, data.file]
                console.log(`[${timestamp}] ➕ File added to array:`, data.file.name, 'Total:', newFiles.length)
                return newFiles
              })
            })
            console.log(`[${timestamp}] ✅ State updated, should trigger re-render NOW`)
          }
          break

        case 'enhanced-prompt':
          console.log('📋 Received enhanced prompt:', data)
          setEnhancedPrompt(data)
          break

        case 'dev-server-starting':
          console.log('🚀 Dev server starting for project:', data.projectId)
          break

        case 'dev-server-fixing':
          console.log(`🔧 Auto-fixing dev server issue: ${data.message}`)
          // Optionally show a progress step
          setProgressSteps((prev) => {
            const newStep = `🔧 ${data.message} (attempt ${data.attempt}/${data.maxAttempts})`
            if (!prev.includes(newStep)) {
              return [...prev, newStep]
            }
            return prev
          })
          break

        case 'dev-server-compilation-error':
          console.error('❌ Compilation error detected:', data.error)
          setProgressSteps((prev) => [
            ...prev,
            `❌ Compilation Error: ${data.error}`,
            `⚠️ The app has code errors that need manual fixing`
          ])
          break

        case 'dev-server-failed':
          console.error('❌ Dev server failed to start:', data.error)
          setProgressSteps((prev) => [
            ...prev,
            `❌ Dev server failed: ${data.error}`
          ])
          break

        case 'dev-server-ready':
          console.log('✅ Dev server ready at:', data.devServerUrl)
          console.log('📡 Full dev-server-ready data:', data)
          console.log('🔄 Setting devServerUrl state to:', data.devServerUrl)
          // Store dev server URL for preview
          setDevServerUrl(data.devServerUrl)
          console.log('✅ devServerUrl state updated')
          break
          
        case 'completion':
          console.log('✅ Application completed:', data.message)
          setIsLoading(false)
          // Add completion message to progress steps
          setProgressSteps(prev => [...prev, data.message])
          break
          
        case 'tool-executing':
          if (data.toolName) {
            console.log('🔧 Tool executing:', data.toolName, data.args)
            
            // Add progress step if available (avoid duplicates)
            if (data.progressStep) {
              setProgressSteps(prev => {
                // Only add if not already present
                if (!prev.includes(data.progressStep)) {
                  return [...prev, data.progressStep]
                }
                return prev
              })
            }
            
            const execution: ToolExecution = {
              id: `tool-${Date.now()}`,
              name: data.toolName,
              status: 'executing',
              args: data.args,
              timestamp: new Date().toISOString(),
            }
            setToolExecutions((prev) => [...prev, execution])
            
            // Capture file content from write_file tool
            if (data.toolName === 'write_file' && data.args) {
              const fileName = data.args.file_path?.split('/').pop() || 'unknown'
              const content = data.args.contents || data.args.content || ''
              
              console.log('📝 Capturing file:', fileName, 'Length:', content.length)
              
              if (content) {
                // Use flushSync for immediate update
                flushSync(() => {
                  setFilesCode(prev => {
                    const separator = prev ? '\n\n' + '='.repeat(60) + '\n\n' : ''
                    return prev + separator + `// FILE: ${fileName}\n\n${content}`
                  })
                })
              }
            }
            
            // Capture file edits from search_replace or edit tools
            if ((data.toolName === 'search_replace' || data.toolName === 'edit') && data.args) {
              const fileName = data.args.file_path?.split('/').pop() || 'unknown'
              const content = data.args.new_string || ''
              
              console.log('✏️ Capturing edit:', fileName, 'Length:', content.length)
              
              if (content) {
                setFilesCode(prev => {
                  return prev + `\n\n// EDIT: ${fileName}\n${content}`
                })
              }
            }
          }
          break

        case 'tool-completed':
          if (data.toolName) {
            console.log('✅ Tool completed:', data.toolName)
            setToolExecutions((prev) =>
              prev.map((exec) =>
                exec.name === data.toolName && exec.status === 'executing'
                  ? { ...exec, status: 'completed', result: data.result }
                  : exec
              )
            )
          }
          break

        case 'tool-error':
          if (data.toolName) {
            console.error('❌ Tool error:', data.toolName, data.error)
            setToolExecutions((prev) =>
              prev.map((exec) =>
                exec.name === data.toolName && exec.status === 'executing'
                  ? { ...exec, status: 'error', error: data.error }
                  : exec
              )
            )
          }
          break

        case 'done':
        case 'complete':
          console.log('✅ Response completed')
          setIsLoading(false)
          currentResponse.current = ''
          break
      }
    }

    socket.onerror = (error) => {
      console.error('❌ WebSocket error:', error)
      setStatus('disconnected')
    }

    socket.onclose = () => {
      console.log('🔌 WebSocket disconnected')
      setStatus('disconnected')
      setSessionInfo({})
    }

    return () => socket.close()
  }, [initialPrompt])

  /**
   * Handle sending message
   */
  const handleSendMessage = (message: string) => {
    sendMessage(ws, message)
  }

  /**
   * Handle clearing chat
   * Clears all chat, output, code, project files (frontend only), and preview
   * Also stops dev server in backend
   */
  const handleClearChat = () => {
    // Send cleanup message to backend to stop dev servers
    if (ws && ws.readyState === WebSocket.OPEN) {
      ws.send(JSON.stringify({ type: 'cleanup-session' }))
    }
    
    // Clear frontend state
    setMessages([])
    setCurrentOutput('')
    setToolExecutions([])
    setFilesCode('')
    setEnhancedPrompt(null)
    setProgressSteps([])
    setProjectFiles([])
    setDevServerUrl(null)
    setCurrentProject(null)
    currentResponse.current = ''
  }

  /**
   * Cleanup function - Reset all state and stop processes
   */
  const handleCleanup = () => {
    console.log('🧹 Cleaning up workspace state...')
    
    // Send cleanup message to backend before closing connection
    if (ws && ws.readyState === WebSocket.OPEN) {
      ws.send(JSON.stringify({ type: 'cleanup-session' }))
    }
    
    // Close WebSocket connection
    ws?.close()
    
    // Reset all state to initial values
    setMessages([])
    setWs(null)
    setStatus('disconnected')
    setIsLoading(false)
    setSessionInfo({})
    setCurrentOutput('')
    setCurrentProject(null)
    setSelectedFile(null)
    setToolExecutions([])
    setFilesCode('')
    setEnhancedPrompt(null)
    setProgressSteps([])
    setProjectFiles([])
    setDevServerUrl(null)
    currentResponse.current = ''
    
    console.log('✅ Workspace cleanup complete')
  }

  /**
   * Handle navigation back to landing with cleanup
   */
  const handleBackToLanding = () => {
    handleCleanup()
    onBackToLanding()
  }

  /**
   * Handle file selection
   */
  const handleFileSelect = (file: FileInfo) => {
    setSelectedFile(file)
  }

  return (
    <div className="h-screen flex flex-col bg-gradient-bg">
      <Header
        sessionInfo={sessionInfo}
        status={status}
        onNavigate={handleBackToLanding}
        showModel={true}
      />

      <div className="flex-1 overflow-hidden">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.3 }}
          className="h-full grid grid-cols-[1fr_2fr] gap-4 p-4"
        >
          {/* Chat Panel */}
          <div className="overflow-hidden">
            <ChatPanel
              messages={messages}
              onSendMessage={handleSendMessage}
              isLoading={isLoading}
              isConnected={status === 'connected'}
              onClearChat={handleClearChat}
              enhancedPrompt={enhancedPrompt}
              progressSteps={progressSteps}
            />
          </div>

          {/* Preview Panel (now includes Project Files as 4th tab) */}
          <div className="overflow-hidden">
            <PreviewPanel
              currentOutput={currentOutput}
              filesCode={filesCode}
              codeBlocks={[]}
              selectedFile={selectedFile}
              project={currentProject}
              projectFiles={projectFiles}
              devServerUrl={devServerUrl}
              onFileSelect={handleFileSelect}
            />
          </div>
        </motion.div>
      </div>
    </div>
  )
}

export default Workspace

