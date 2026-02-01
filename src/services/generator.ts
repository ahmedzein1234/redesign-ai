import { withRetry } from '../utils/retry';
import { GenerationError } from '../utils/errors';
import { getGenerationPrompt, GENERATION_SYSTEM_PROMPT } from '../prompts/generation';
import type { AnalysisResult } from '../types';

const OPENROUTER_API_URL = 'https://openrouter.ai/api/v1/chat/completions';
// Use Gemini 2.0 Flash for fast generation
const MODEL = 'google/gemini-2.0-flash-001';

interface ImageAsset {
  url: string;
  type: 'logo' | 'hero' | 'product' | 'team' | 'general';
  alt?: string;
  upscaledUrl?: string;
}

interface WhiteLabelOptions {
  enabled: boolean;
  companyName?: string;
  logoUrl?: string;
}

interface OpenRouterResponse {
  choices: Array<{
    message: {
      content: string;
    };
  }>;
  error?: {
    message: string;
  };
}

/**
 * Generate HTML from analysis using Claude via OpenRouter
 */
export async function generateHtml(
  apiKey: string,
  analysis: AnalysisResult,
  originalImages?: ImageAsset[],
  whiteLabel?: WhiteLabelOptions
): Promise<string> {
  return withRetry(
    async () => {
      const response = await fetch(OPENROUTER_API_URL, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${apiKey}`,
          'Content-Type': 'application/json',
          'HTTP-Referer': 'https://redesign.ai',
          'X-Title': 'ReDesign.ai',
        },
        body: JSON.stringify({
          model: MODEL,
          messages: [
            {
              role: 'system',
              content: GENERATION_SYSTEM_PROMPT,
            },
            {
              role: 'user',
              content: getGenerationPrompt(analysis, originalImages, whiteLabel),
            },
          ],
          max_tokens: 8000,
          temperature: 0.4,
        }),
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new GenerationError(
          `OpenRouter API error: ${response.status} - ${errorText}`
        );
      }

      const data = (await response.json()) as OpenRouterResponse;

      if (data.error) {
        throw new GenerationError(`OpenRouter error: ${data.error.message}`);
      }

      const content = data.choices?.[0]?.message?.content;

      if (!content) {
        throw new GenerationError('No response content from Claude');
      }

      // Clean up the HTML
      const html = cleanHtmlResponse(content);

      // Basic validation
      if (!html.startsWith('<!DOCTYPE html>') && !html.startsWith('<!doctype html>')) {
        throw new GenerationError('Generated content is not valid HTML');
      }

      return html;
    },
    { maxAttempts: 2, initialDelay: 3000 }
  );
}

/**
 * Clean up HTML response
 */
function cleanHtmlResponse(content: string): string {
  let html = content.trim();

  // Remove markdown code blocks if present
  if (html.startsWith('```')) {
    html = html.replace(/^```(?:html)?\n?/, '').replace(/\n?```$/, '');
  }

  // Ensure proper DOCTYPE
  if (!html.toLowerCase().startsWith('<!doctype')) {
    html = '<!DOCTYPE html>\n' + html;
  }

  return html;
}
