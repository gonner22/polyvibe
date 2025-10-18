/**
 * PolyVibe Files Panel Component
 * 
 * Displays the file tree of the generated project
 * with file navigation and preview capabilities.
 */

import React, { useState, useEffect, useRef } from 'react'
import { Folder, File, RefreshCw, Loader2 } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Badge } from '@/components/ui/badge'
import { cn, formatFileSize, getFileIcon } from '@/lib/utils'
import { API_BASE_URL, FILES_REFRESH_INTERVAL } from '@/lib/constants'
import type { Project, FileInfo } from '@/types'

interface FilesPanelProps {
  project: Project | null
  onFileSelect?: (file: FileInfo) => void
  projectFiles?: FileInfo[]
}

/**
 * Files Panel Component
 * 
 * Shows all files created by the AI in an organized tree view
 */
export function FilesPanel({ project, onFileSelect, projectFiles: externalFiles = [] }: FilesPanelProps) {
  // Use external files directly if available, otherwise use fetched files
  const [fetchedFiles, setFetchedFiles] = useState<FileInfo[]>([])
  const [selectedFile, setSelectedFile] = useState<FileInfo | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const filesEndRef = useRef<HTMLDivElement>(null)
  
  // Prioritize external files over fetched files
  const files = externalFiles.length > 0 ? externalFiles : fetchedFiles
  
  // Auto-scroll when new files are added
  useEffect(() => {
    const timestamp = new Date().toISOString()
    console.log(`[${timestamp}] 📂 FilesPanel files changed:`, files.length, 'files')
    if (files.length > 0) {
      console.log(`[${timestamp}] 🔽 Auto-scrolling FilesPanel`)
      filesEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' })
    }
  }, [files])

  /**
   * Fetch project files from backend
   */
  const fetchFiles = async () => {
    if (!project) return
    
    try {
      setIsLoading(true)
      const response = await fetch(`${API_BASE_URL}/api/project/files`)
      const data = await response.json()
      
      setFetchedFiles(data.files || [])
    } catch (error) {
      console.error('Failed to fetch project files:', error)
    } finally {
      setIsLoading(false)
    }
  }

  /**
   * Fetch files when project changes (fallback when no external files)
   */
  useEffect(() => {
    fetchFiles()
    
    // Poll for file updates
    const interval = setInterval(fetchFiles, FILES_REFRESH_INTERVAL)
    return () => clearInterval(interval)
  }, [project])

  /**
   * Handle file click
   */
  const handleFileClick = (file: FileInfo) => {
    setSelectedFile(file)
    onFileSelect?.(file)
  }

  // Debug: Log when component renders
  console.log('🎨 FilesPanel RENDER - files count:', files.length, 'externalFiles:', externalFiles.length)

  return (
    <Card className="h-full flex flex-col overflow-hidden bg-card border-border">
      <CardHeader className="border-b border-border bg-background/50 pb-4">
        <div className="flex items-center gap-2 mb-2">
          <Folder className="w-6 h-6 text-secondary" />
          <CardTitle className="text-xl">Project Files</CardTitle>
        </div>
        
        {project && (
          <div className="flex items-center gap-3 pt-2 border-t border-border">
            <Badge variant="outline" className="text-secondary border-secondary">
              {project.name}
            </Badge>
            <Badge variant="secondary" className="text-muted-foreground">
              {files.length} {files.length === 1 ? 'file' : 'files'}
            </Badge>
          </div>
        )}
      </CardHeader>

      <CardContent className="flex-1 overflow-hidden p-0">
        <ScrollArea className="h-full p-4 scrollbar-thin">
          {isLoading && files.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full gap-4 text-muted-foreground">
              <Loader2 className="w-12 h-12 animate-spin text-primary" />
              <p className="text-lg">Loading files...</p>
            </div>
          ) : files.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full gap-4 text-muted-foreground text-center">
              <Folder className="w-16 h-16 opacity-50" />
              <div>
                <p className="text-lg font-medium text-foreground mb-1">
                  No files created yet
                </p>
                <p className="text-sm">
                  Files will appear here as the AI creates them
                </p>
              </div>
            </div>
          ) : (
            <div className="flex flex-col gap-2">
              {files.map((file) => (
                <button
                  key={`${file.name}-${file.createdAt}`}
                  className={cn(
                    "flex items-center gap-3 p-3 rounded-lg border transition-all",
                    "hover:bg-background hover:border-primary hover:translate-x-1",
                    "bg-muted border-transparent",
                    selectedFile?.name === file.name && "bg-background border-secondary shadow-md shadow-secondary/20"
                  )}
                  onClick={() => handleFileClick(file)}
                >
                  <div className="text-2xl">
                    {getFileIcon(file.name)}
                  </div>
                  
                  <div className="flex-1 min-w-0 text-left">
                    <div className="font-medium text-foreground truncate">
                      {file.name}
                    </div>
                    <div className="flex items-center gap-2 mt-0.5">
                      <span className="text-xs text-muted-foreground">
                        {formatFileSize(file.size)}
                      </span>
                      {file.path && file.path !== file.name && (
                        <span className="text-xs text-secondary font-mono truncate">
                          {file.path}
                        </span>
                      )}
                    </div>
                  </div>
                </button>
              ))}
              {/* Invisible div for auto-scroll */}
              <div ref={filesEndRef} />
            </div>
          )}
        </ScrollArea>
      </CardContent>

      {project && (
        <div className="p-4 border-t border-border bg-background/50">
          <Button
            variant="outline"
            className="w-full"
            onClick={fetchFiles}
            disabled={isLoading}
          >
            <RefreshCw className={cn("w-4 h-4 mr-2", isLoading && "animate-spin")} />
            Refresh
          </Button>
        </div>
      )}
    </Card>
  )
}

export default FilesPanel

