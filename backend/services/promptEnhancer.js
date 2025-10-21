/**
 * PolyVibe Prompt Enhancer Service - AI-Powered
 * 
 * Uses Qwen Code to dynamically generate contextual sections:
 * - Key Features
 * - Design Approach  
 * - Structure
 * 
 * Similar to Base44's intelligent prompt enhancement.
 */

import { getEnhancementSystemPrompt, FALLBACK_TEMPLATES } from './systemPrompts.js';

export class PromptEnhancer {
  /**
   * Enhance user prompt with AI-generated structured format
   * @param {string} userPrompt - Original user prompt
   * @param {Object} qwenClient - Qwen Code client instance
   * @param {Object} GeminiEventType - Event type enum
   * @returns {Promise<Object>} Enhanced prompt with structure
   */
  async enhancePrompt(userPrompt, qwenClient, GeminiEventType) {
    const promptType = this.detectPromptType(userPrompt);
    
    try {
      // Generate sections using AI
      const sections = await this.generateSections(userPrompt, promptType, qwenClient, GeminiEventType);
      
      return {
        original: userPrompt,
        enhanced: this.buildEnhancedPrompt(userPrompt, sections),
        promptType: promptType
      };
    } catch (error) {
      console.warn('⚠️ AI generation failed, using fallback template:', error.message);
      
      // Fallback to static templates
      const template = FALLBACK_TEMPLATES[promptType] || FALLBACK_TEMPLATES.web;
      
      return {
        original: userPrompt,
        enhanced: this.buildEnhancedPrompt(userPrompt, template),
        promptType: promptType
      };
    }
  }

  /**
   * Generate sections using Qwen AI
   * @param {string} userPrompt 
   * @param {string} promptType 
   * @param {Object} qwenClient - GeminiClient instance
   * @param {Object} GeminiEventType - Event type enum
   * @returns {Promise<Object>} Generated sections
   */
  async generateSections(userPrompt, promptType, qwenClient, GeminiEventType) {
    const systemPrompt = getEnhancementSystemPrompt(userPrompt, promptType);
    
    console.log('🤖 Generating AI-powered sections for:', userPrompt.substring(0, 50));
    
    // Create message with system prompt embedded
    const fullPrompt = `${systemPrompt}\n\nUser request: ${userPrompt}`;
    
    // Use sendMessageStream to get response
    const stream = qwenClient.sendMessageStream(
      [{ text: fullPrompt }],
      new AbortController().signal,
      `enhancement-${Date.now()}`
    );
    
    let responseText = '';
    
    // Collect all text from stream
    for await (const event of stream) {
      if (event.type === GeminiEventType.Content) {
        responseText += event.value;
      }
    }
    
    console.log('📝 AI response received, length:', responseText.length);
    
    // Try to find JSON in the response
    const jsonMatch = responseText.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      throw new Error('No JSON found in AI response');
    }
    
    const sections = JSON.parse(jsonMatch[0]);
    
    // Validate sections
    if (!sections.keyFeatures || !sections.designApproach || !sections.structure) {
      throw new Error('Invalid sections structure from AI');
    }
    
    console.log('✅ AI sections generated successfully:', {
      features: sections.keyFeatures.length,
      approach: sections.designApproach.length,
      structure: sections.structure.length
    });
    
    return sections;
  }

  /**
   * Detect prompt type based on keywords
   * @param {string} prompt 
   * @returns {string} Prompt type
   */
  detectPromptType(prompt) {
    const lowerPrompt = prompt.toLowerCase();
    
    if (lowerPrompt.includes('backend') || lowerPrompt.includes('api') || lowerPrompt.includes('server')) {
      return 'backend';
    }
    if (lowerPrompt.includes('fullstack') || lowerPrompt.includes('full stack')) {
      return 'fullstack';
    }
    if (lowerPrompt.includes('app') || lowerPrompt.includes('application')) {
      return 'app';
    }
    
    return 'web'; // Default to web
  }

  /**
   * Build enhanced prompt with template (Base44 style)
   * @param {string} userPrompt 
   * @param {Object} sections - Generated or fallback sections
   * @returns {string} Enhanced prompt
   */
  buildEnhancedPrompt(userPrompt, sections) {
    const keyFeatures = sections.keyFeatures.join('\n• ');
    const designApproach = sections.designApproach.join('\n• ');
    const structure = sections.structure.join('\n• ');
    
    return `${userPrompt}

## Key Features:
• ${keyFeatures}

## Design Approach:
• ${designApproach}

## Structure:
• ${structure}

Let me build this for you:

IMPORTANT: You must follow this exact format:
1. Execute tools only (write_file, edit, search_replace, run_terminal_cmd)
2. DO NOT generate any additional text or explanations
3. DO NOT repeat the template structure
4. When all tools are executed, respond ONLY with: "✅ Application completed successfully!"

STRUCTURE GUIDELINES (CRITICAL):
- For simple web projects: Use flat structure (index.html, styles.css, script.js in root)
- For React apps with react-scripts: MUST create public/index.html (react-scripts requires it)
- For React apps without react-scripts: Can use index.html in root
- Structure requirements:
  * If using react-scripts: public/index.html + src/ folder
  * If using vite/parcel: index.html in root + src/ folder
  * package.json in root with dependencies
  * All in ONE directory level - NO nested project folders
- DO NOT use create-react-app, vite create, or similar scaffolding commands
- DO NOT create nested project directories (e.g., avoid project-name/project-name/)
- Keep everything in the current working directory

PUBLIC_URL AND ASSETS (CRITICAL):
NEVER use %PUBLIC_URL% variable in HTML files:

❌ WRONG - DO NOT DO THIS:
<link rel="icon" href="%PUBLIC_URL%/favicon.ico" />  // ❌ Breaks Express routing
<img src="%PUBLIC_URL%/logo.png" />  // ❌ Not needed

✅ CORRECT - DO THIS:
<link rel="icon" href="data:image/svg+xml,<svg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 100 100%22><text y=%22.9em%22 font-size=%2290%22>🎮</text></svg>" />
// OR simply omit favicon if not needed
// OR use CDN links for fonts/icons

REACT IMPORT RULES (CRITICAL):
When creating React projects, follow these EXACT import patterns:

❌ WRONG - DO NOT DO THIS:
// In src/index.js:
import './index.css';              // ❌ If file doesn't exist
import TicTacToe from './src/TicTacToe';  // ❌ Wrong path (double src/)
import App from '../App';          // ❌ Going up directories unnecessarily

✅ CORRECT - DO THIS:
// In src/index.js:
import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';           // ✅ Relative to current file (src/)
import './App.css';                // ✅ Only if file exists

// In src/App.js:
import React from 'react';
import Component from './Component';  // ✅ Same directory
import './App.css';                   // ✅ Same directory

IMPORT PATH RULES:
1. Files in SAME directory: import X from './FileName'
2. Files in subdirectory: import X from './folder/FileName'
3. Files in parent directory: import X from '../FileName' (avoid if possible)
4. NEVER use absolute paths like './src/...' when already inside src/
5. NEVER import CSS files that don't exist
6. Component imports: Use PascalCase (App, TicTacToe, Board)
7. Always omit .js/.jsx extension in imports

IMPORTANT COMMANDS:
✅ DO: npm install (to install dependencies)
❌ DON'T: npm start, npm run dev, vite, parcel (dev servers are auto-started by the system)
❌ DON'T: Run any dev server commands - the preview system handles this automatically

WRONG STRUCTURE (DO NOT DO THIS):
❌ Running "npx create-react-app my-app" creates nested folders
❌ Project root → my-app folder → actual files (TOO NESTED!)
❌ Running "npm start" - dev server is auto-started

CORRECT STRUCTURE (DO THIS):
✅ Project root → index.html, src/, package.json (FLAT!)
✅ All files directly accessible from project root
✅ Run "npm install" only, then STOP`;
  }
}
