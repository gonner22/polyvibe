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

STRUCTURE GUIDELINES:
- For simple web projects: Prefer flat structure (index.html, styles.css, script.js in root)
- For complex apps/frameworks: Use appropriate structure (src/, public/, etc. if needed)
- Choose the structure that best fits the project requirements
- Keep it as simple as possible while meeting the project needs`;
  }
}
