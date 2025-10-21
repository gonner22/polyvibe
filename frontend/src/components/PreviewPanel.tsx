import { useState, useEffect, useRef } from 'react'
import { Eye, FileText, Code2, Copy, ExternalLink, Loader2, FolderTree } from 'lucide-react'
import { Card } from '@/components/ui/card'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Button } from '@/components/ui/button'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Badge } from '@/components/ui/badge'
import { API_BASE_URL, PREVIEW_REFRESH_INTERVAL } from '@/lib/constants'
import FilesPanel from './FilesPanel'
import type { FileInfo, Project } from '@/types'

interface PreviewPanelProps {
  currentOutput?: string
  filesCode?: string
  codeBlocks?: Array<{ language?: string; content: string; type: string }>
  selectedFile?: FileInfo | null
  project?: Project | null
  projectFiles?: FileInfo[]
  devServerUrl?: string | null
  onFileSelect?: (file: FileInfo) => void
}

/**
 * Preview panel component for the workspace
 * Displays live preview, code output, and provides export functionality
 */
export function PreviewPanel({
  currentOutput,
  filesCode = '',
  codeBlocks = [],
  selectedFile,
  project,
  projectFiles: externalProjectFiles = [],
  devServerUrl,
  onFileSelect,
}: PreviewPanelProps) {
  const [activeTab, setActiveTab] = useState('preview')
  const [fetchedProjectFiles, setFetchedProjectFiles] = useState<FileInfo[]>([])
  const [previewUrl, setPreviewUrl] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const codeEndRef = useRef<HTMLDivElement>(null)
  const hasInitializedPreview = useRef(false)
  
  // Prioritize external files over fetched files
  // const projectFiles = externalProjectFiles.length > 0 ? externalProjectFiles : fetchedProjectFiles

  /**
   * Fetch project files and build preview URL
   * LEGACY/FALLBACK: Only used for old static preview system
   * Does NOT run if devServerUrl is set (to avoid overwriting dev server URL)
   */
  const fetchProjectFiles = async () => {
    try {
      // CRITICAL: Don't overwrite dev server URL with static preview
      if (devServerUrl) {
        console.log('⏭️ Skipping fetchProjectFiles - dev server URL already set:', devServerUrl)
        return
      }
      
      setIsLoading(true)
      const response = await fetch(`${API_BASE_URL}/api/project/files`)
      const data = await response.json()

      if (data.files && data.files.length > 0) {
        setFetchedProjectFiles(data.files)

        // Find HTML file for preview
        const htmlFile = data.files.find(
          (f: FileInfo) => f.name.endsWith('.html') || f.name === 'index.html'
        )

        if (htmlFile && data.project) {
          // Build preview URL using full path (includes subdirectories like public/)
          const url = `${API_BASE_URL}/preview/${data.project.id}/${htmlFile.path}`
          console.log('📝 Setting static preview URL:', url)
          setPreviewUrl(url)
        }
      }
    } catch (error) {
      console.error('Failed to fetch project files:', error)
    } finally {
      setIsLoading(false)
    }
  }

  /**
   * Update preview URL when external files change - SMART INDEX.HTML DETECTION
   * IMPORTANT: Only runs ONCE when index.html is first detected
   * Does NOT run again if devServerUrl is already set (to avoid overwriting)
   */
  useEffect(() => {
    const filesTimestamp = new Date().toISOString()
    console.log(`[${filesTimestamp}] 🔄 useEffect triggered - files: ${externalProjectFiles.length}, hasInit: ${hasInitializedPreview.current}, previewUrl: ${previewUrl}, devServerUrl: ${devServerUrl}`)
    
    if (externalProjectFiles.length > 0 && project && !hasInitializedPreview.current) {
      console.log(`[${filesTimestamp}] 📦 PreviewPanel files updated:`, externalProjectFiles.length)
      
      // Check if we have any index.html (in any location)
      const indexHtml = externalProjectFiles.find(f => f.name === 'index.html')
      if (indexHtml) {
        // Mark as initialized to prevent re-runs
        hasInitializedPreview.current = true
        
        // Fetch the actual location of index.html from backend
        fetch(`${API_BASE_URL}/api/project/${project.id}/index-location`)
          .then(res => res.json())
          .then(async data => {
            if (data.success && data.path) {
              if (data.needsDevServer) {
                console.log(`[${filesTimestamp}] ⏳ Project needs dev server - waiting for backend to auto-start after npm install...`)
                
                // Set loading state while dev server starts
                setIsLoading(true)
                setPreviewUrl(null) // Clear old preview
                
                // Backend will automatically start dev server after npm install completes
                // It will send 'dev-server-ready' WebSocket event with the URL
                // We just need to wait for that event (handled in Workspace.tsx)
              } else {
                // Static HTML project - use direct preview
                const timestamp = Date.now()
                const newPreviewUrl = `${API_BASE_URL}/preview/${project.id}/${data.path}?t=${timestamp}`
                console.log(`[${filesTimestamp}] 🔄 FORCING preview reload:`, newPreviewUrl, '(found at:', data.path, ')')
                setPreviewUrl(newPreviewUrl)
              }
            }
          })
          .catch(err => {
            console.error('Failed to get index.html location:', err)
          })
      } else {
        console.log(`[${filesTimestamp}] ⏳ Waiting for index.html...`)
      }
    }
  }, [externalProjectFiles.length, project])

  /**
   * Clear preview when project is null (user navigated away)
   */
  useEffect(() => {
    if (!project) {
      console.log('🧹 Project is null, clearing preview state')
      setPreviewUrl(null)
      setFetchedProjectFiles([])
      hasInitializedPreview.current = false
    }
  }, [project])

  /**
   * Poll for file updates (fallback)
   * ONLY runs for static HTML projects (not for dev server projects)
   */
  useEffect(() => {
    // Don't poll if we have a dev server (it handles hot reloading)
    if (devServerUrl) {
      console.log('⏭️ Skipping file polling - dev server handles updates')
      return
    }
    
    fetchProjectFiles()
    const interval = setInterval(fetchProjectFiles, PREVIEW_REFRESH_INTERVAL)
    return () => clearInterval(interval)
  }, [devServerUrl])

  /**
   * Auto-scroll to bottom when filesCode updates
   */
  useEffect(() => {
    if (filesCode && activeTab === 'code') {
      codeEndRef.current?.scrollIntoView({ behavior: 'smooth' })
    }
  }, [filesCode, activeTab])

  /**
   * Update preview when selectedFile changes
   */
  useEffect(() => {
    if (selectedFile && selectedFile.name.endsWith('.html')) {
      fetchProjectFiles()
    }
  }, [selectedFile])

  /**
   * Update preview when dev server URL is ready
   */
  useEffect(() => {
    if (devServerUrl) {
      console.log('✅ Dev server URL received, updating preview:', devServerUrl)
      console.log('🔍 Current previewUrl before update:', previewUrl)
      console.log('🔍 hasInitializedPreview.current:', hasInitializedPreview.current)
      setPreviewUrl(devServerUrl)
      setIsLoading(false)
      console.log('✅ previewUrl set to:', devServerUrl)
    }
  }, [devServerUrl])

  /**
   * Extract code blocks from messages
   * (Currently unused but kept for future features)
   */
  // const extractCodeBlocks = () => {
  //   return codeBlocks.filter((block) => block.type === 'code')
  // }

  /**
   * Handle export functionality - Download project as ZIP
   */
  const handleExport = async () => {
    if (!project) {
      console.warn('No project to export');
      return;
    }

    try {
      console.log(`📦 Exporting project: ${project.id}`);
      
      // Call backend endpoint to get ZIP
      const response = await fetch(`http://localhost:3001/api/project/${project.id}/export`);
      
      if (!response.ok) {
        throw new Error('Export failed');
      }

      // Get blob from response
      const blob = await response.blob();
      
      // Create download link
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${project.fullName}.zip`;
      document.body.appendChild(a);
      a.click();
      
      // Cleanup
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
      
      console.log('✅ Project exported successfully');
    } catch (error) {
      console.error('❌ Export failed:', error);
      alert('Failed to export project. Please try again.');
    }
  }

  /**
   * Copy content to clipboard
   */
  const copyToClipboard = async (content: string) => {
    try {
      await navigator.clipboard.writeText(content)
      console.log('✅ Content copied to clipboard')
    } catch (err) {
      console.error('❌ Failed to copy:', err)
    }
  }

  return (
    <Card className="h-full flex flex-col overflow-hidden bg-background">
      <Tabs value={activeTab} onValueChange={setActiveTab} className="h-full flex flex-col">
        <div className="px-6 pt-6 pb-4 border-b border-border bg-card/50 flex justify-between items-center">
          <TabsList className="bg-muted">
            <TabsTrigger value="preview" className="gap-2">
              <Eye className="w-4 h-4" />
              Preview
            </TabsTrigger>
            <TabsTrigger value="output" className="gap-2">
              <FileText className="w-4 h-4" />
              Output
            </TabsTrigger>
            <TabsTrigger value="code" className="gap-2">
              <Code2 className="w-4 h-4" />
              Code
            </TabsTrigger>
            <TabsTrigger value="files" className="gap-2">
              <FolderTree className="w-4 h-4" />
              Project Files
            </TabsTrigger>
          </TabsList>

          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => currentOutput && copyToClipboard(currentOutput)}
              disabled={!currentOutput}
            >
              <Copy className="w-4 h-4 mr-2" />
              Copy
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={handleExport}
              disabled={!project}
            >
              <ExternalLink className="w-4 h-4 mr-2" />
              Export ZIP
            </Button>
          </div>
        </div>

        <div className="flex-1 overflow-hidden">
          <TabsContent value="preview" className="h-full m-0 p-4">
            {previewUrl ? (
              <div className="h-full flex flex-col gap-3">
                <div className="flex justify-between items-center px-4 py-2 bg-muted rounded-lg">
                  <Badge variant="secondary" className="gap-2">
                    <Eye className="w-3 h-3" />
                    Live Preview
                  </Badge>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => window.open(previewUrl, '_blank')}
                  >
                    <ExternalLink className="w-4 h-4 mr-2" />
                    Open in New Tab
                  </Button>
                </div>
                <iframe
                  src={previewUrl}
                  className="flex-1 w-full border border-border rounded-lg bg-white"
                  title="Project Preview"
                  sandbox="allow-scripts allow-same-origin allow-forms"
                />
              </div>
            ) : (
              <div className="h-full flex flex-col items-center justify-center gap-4 text-muted-foreground">
                {isLoading ? (
                  <>
                    <Loader2 className="w-12 h-12 animate-spin text-primary" />
                    <p className="text-lg">Loading preview...</p>
                  </>
                ) : (
                  <>
                    <Eye className="w-16 h-16 opacity-50" />
                    <div className="text-center">
                      <h4 className="text-lg font-medium text-foreground mb-1">
                        No preview available
                      </h4>
                      <p className="text-sm max-w-xs">
                        The live preview will appear here once HTML files are created.
                      </p>
                    </div>
                  </>
                )}
              </div>
            )}
          </TabsContent>

          <TabsContent value="output" className="h-full m-0 p-4">
            <ScrollArea className="h-full scrollbar-thin">
              {currentOutput ? (
                <pre className="bg-card border border-border rounded-lg p-4 text-foreground font-mono text-sm leading-relaxed whitespace-pre-wrap break-words">
                  {currentOutput}
                </pre>
              ) : (
                <div className="h-full flex flex-col items-center justify-center gap-4 text-muted-foreground">
                  <FileText className="w-16 h-16 opacity-50" />
                  <div className="text-center">
                    <h4 className="text-lg font-medium text-foreground mb-1">No output yet</h4>
                    <p className="text-sm">Start a conversation to see code output and results here.</p>
                  </div>
                </div>
              )}
            </ScrollArea>
          </TabsContent>

          <TabsContent value="code" className="h-full m-0 p-0">
            {filesCode ? (
              <div className="h-full relative bg-[#3e31a2] overflow-hidden">
                {/* Commodore 64 style header */}
                <div className="bg-[#3e31a2] border-b-2 border-[#7b71da] px-4 py-2 font-mono text-[#7b71da] text-sm">
                  <div className="flex items-center justify-between">
                    <span>**** POLYVIBE CODE GENERATOR V1 ****</span>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => copyToClipboard(filesCode)}
                      className="h-6 text-[#7b71da] hover:text-white hover:bg-[#7b71da]/20"
                    >
                      <Copy className="w-3 h-3 mr-1" />
                      COPY ALL
                    </Button>
                  </div>
                  <div className="text-xs mt-1">64K RAM SYSTEM  38911 BASIC BYTES FREE</div>
                </div>
                
                {/* Code streaming area with C64 style */}
                <ScrollArea className="h-[calc(100%-4rem)] p-4">
                  <pre 
                    className="font-mono text-sm leading-relaxed whitespace-pre-wrap break-words"
                    style={{
                      color: '#7b71da',
                      textShadow: '0 0 5px rgba(123, 113, 218, 0.5)',
                      fontFamily: '"Courier New", "C64 Pro Mono", monospace'
                    }}
                  >
                    <span className="text-[#7b71da]">READY.</span>
                    {'\n'}
                    <span className="text-[#a5f7f7]">LOAD "*",8,1</span>
                    {'\n'}
                    <span className="text-[#7b71da]">SEARCHING FOR FILES...</span>
                    {'\n'}
                    <span className="text-[#7b71da]">LOADING...</span>
                    {'\n\n'}
                    {filesCode}
                    {'\n\n'}
                    <span className="text-[#a5f7f7]">READY.</span>
                    {'\n'}
                    <span className="inline-block w-2 h-4 bg-[#7b71da] animate-pulse ml-1">█</span>
                    <div ref={codeEndRef} />
                  </pre>
                </ScrollArea>
                
                {/* Scanline effect */}
                <div 
                  className="absolute inset-0 pointer-events-none z-10"
                  style={{
                    background: 'repeating-linear-gradient(0deg, rgba(0, 0, 0, 0.15) 0px, transparent 1px, transparent 2px, rgba(0, 0, 0, 0.15) 3px)',
                    animation: 'scanline 8s linear infinite'
                  }}
                />
                
                {/* CRT glow effect */}
                <div 
                  className="absolute inset-0 pointer-events-none"
                  style={{
                    boxShadow: 'inset 0 0 100px rgba(123, 113, 218, 0.1)',
                    background: 'radial-gradient(ellipse at center, transparent 0%, rgba(0, 0, 0, 0.3) 100%)'
                  }}
                />
              </div>
            ) : (
              <div className="h-full flex flex-col items-center justify-center gap-4 text-muted-foreground bg-[#3e31a2]/20">
                <Code2 className="w-16 h-16 opacity-50 text-[#7b71da]" />
                <div className="text-center font-mono">
                  <h4 className="text-lg font-medium text-[#7b71da] mb-2">
                    **** COMMODORE 64 BASIC V2 ****
                  </h4>
                  <p className="text-sm text-[#7b71da] mb-1">
                    64K RAM SYSTEM  38911 BASIC BYTES FREE
                  </p>
                  <p className="text-sm text-[#7b71da]">
                    READY.<br />
                    <span className="animate-pulse">█</span>
                  </p>
                  <p className="text-xs text-muted-foreground mt-6">
                    Waiting for code generation...
                  </p>
                </div>
              </div>
            )}
          </TabsContent>

          <TabsContent value="files" className="h-full m-0 p-0">
            <FilesPanel 
              project={project ?? null} 
              onFileSelect={onFileSelect}
              projectFiles={externalProjectFiles}
            />
          </TabsContent>
        </div>
      </Tabs>
    </Card>
  )
}

export default PreviewPanel

