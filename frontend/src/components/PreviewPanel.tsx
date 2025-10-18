import React, { useState, useEffect } from 'react'
import { Eye, FileText, Code2, Copy, ExternalLink, Loader2 } from 'lucide-react'
import { Card } from '@/components/ui/card'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Button } from '@/components/ui/button'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Badge } from '@/components/ui/badge'
import { cn } from '@/lib/utils'
import { API_BASE_URL, PREVIEW_REFRESH_INTERVAL } from '@/lib/constants'
import type { FileInfo, Project } from '@/types'

interface PreviewPanelProps {
  currentOutput?: string
  codeBlocks?: Array<{ language?: string; content: string; type: string }>
  onExport?: (content: string, format: string) => void
  selectedFile?: FileInfo | null
  project?: Project | null
}

/**
 * Preview panel component for the workspace
 * Displays live preview, code output, and provides export functionality
 */
export function PreviewPanel({
  currentOutput,
  codeBlocks = [],
  onExport,
  selectedFile,
  project,
}: PreviewPanelProps) {
  const [activeTab, setActiveTab] = useState('preview')
  const [projectFiles, setProjectFiles] = useState<FileInfo[]>([])
  const [previewUrl, setPreviewUrl] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(false)

  /**
   * Fetch project files and build preview URL
   */
  const fetchProjectFiles = async () => {
    try {
      setIsLoading(true)
      const response = await fetch(`${API_BASE_URL}/api/project/files`)
      const data = await response.json()

      if (data.files && data.files.length > 0) {
        setProjectFiles(data.files)

        // Find HTML file for preview
        const htmlFile = data.files.find(
          (f: FileInfo) => f.name.endsWith('.html') || f.name === 'index.html'
        )

        if (htmlFile && data.project) {
          // Build preview URL
          const url = `${API_BASE_URL}/preview/${data.project.id}/${htmlFile.name}`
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
   * Poll for file updates
   */
  useEffect(() => {
    fetchProjectFiles()
    const interval = setInterval(fetchProjectFiles, PREVIEW_REFRESH_INTERVAL)
    return () => clearInterval(interval)
  }, [])

  /**
   * Update preview when selectedFile changes
   */
  useEffect(() => {
    if (selectedFile && selectedFile.name.endsWith('.html')) {
      fetchProjectFiles()
    }
  }, [selectedFile])

  /**
   * Extract code blocks from messages
   */
  const extractCodeBlocks = () => {
    return codeBlocks.filter((block) => block.type === 'code')
  }

  /**
   * Handle export functionality
   */
  const handleExport = (format: string) => {
    if (onExport && currentOutput) {
      onExport(currentOutput, format)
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

  const extractedCodeBlocks = extractCodeBlocks()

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
              onClick={() => handleExport('txt')}
              disabled={!currentOutput}
            >
              <ExternalLink className="w-4 h-4 mr-2" />
              Export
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

          <TabsContent value="code" className="h-full m-0 p-4">
            <ScrollArea className="h-full scrollbar-thin">
              {extractedCodeBlocks.length > 0 ? (
                <div className="flex flex-col gap-4">
                  {extractedCodeBlocks.map((block, index) => (
                    <div
                      key={index}
                      className="bg-card border border-border rounded-lg overflow-hidden"
                    >
                      <div className="flex justify-between items-center px-4 py-2 bg-muted border-b border-border">
                        <Badge variant="secondary" className="uppercase text-xs font-semibold">
                          {block.language || 'text'}
                        </Badge>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => copyToClipboard(block.content)}
                          className="h-8"
                        >
                          <Copy className="w-3 h-3" />
                        </Button>
                      </div>
                      <pre className="p-4 font-mono text-sm leading-relaxed text-foreground overflow-x-auto">
                        <code>{block.content}</code>
                      </pre>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="h-full flex flex-col items-center justify-center gap-4 text-muted-foreground">
                  <Code2 className="w-16 h-16 opacity-50" />
                  <div className="text-center">
                    <h4 className="text-lg font-medium text-foreground mb-1">No code blocks yet</h4>
                    <p className="text-sm">Ask Qwen Code to generate code to see it here.</p>
                  </div>
                </div>
              )}
            </ScrollArea>
          </TabsContent>
        </div>
      </Tabs>
    </Card>
  )
}

export default PreviewPanel

