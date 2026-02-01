import { withRetry } from '../utils/retry';
import { AnalysisError } from '../utils/errors';
import { getAnalysisPrompt, ANALYSIS_SYSTEM_PROMPT } from '../prompts/analysis';
import { callKimiVision, MODELS, extractJSON } from '../utils/openrouter';
import type { AnalysisResult, BusinessType } from '../types';

const OPENROUTER_API_URL = 'https://openrouter.ai/api/v1/chat/completions';
// Use Kimi K2.5 for native multimodal vision analysis
const MODEL = MODELS.VISION; // 'moonshotai/kimi-k2.5'

interface BrandAssets {
  logos: string[];
  favicon: string | null;
  colors: string[];
  fonts: string[];
  socialLinks: Record<string, string>;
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
 * Analyze website screenshot using Claude Vision via OpenRouter
 */
export async function analyzeWebsite(
  apiKey: string,
  screenshotBase64: string,
  businessType: BusinessType,
  scrapedContent?: string,
  contentType: string = 'image/png',
  branding?: BrandAssets
): Promise<AnalysisResult> {
  return withRetry(
    async () => {
      // Build message content - include image only if it's a real screenshot
      const userContent: Array<{ type: string; image_url?: { url: string }; text?: string }> = [];

      // Only include image if it's not an SVG placeholder
      if (!contentType.includes('svg')) {
        userContent.push({
          type: 'image_url',
          image_url: {
            url: `data:${contentType};base64,${screenshotBase64}`,
          },
        });
      }

      userContent.push({
        type: 'text',
        text: getAnalysisPrompt(businessType, scrapedContent, branding),
      });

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
              content: ANALYSIS_SYSTEM_PROMPT,
            },
            {
              role: 'user',
              content: userContent,
            },
          ],
          max_tokens: 4000,
          temperature: 0.3,
        }),
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new AnalysisError(
          `OpenRouter API error: ${response.status} - ${errorText}`
        );
      }

      const data = (await response.json()) as OpenRouterResponse;

      if (data.error) {
        throw new AnalysisError(`OpenRouter error: ${data.error.message}`);
      }

      const content = data.choices?.[0]?.message?.content;

      if (!content) {
        throw new AnalysisError('No response content from Claude');
      }

      // Parse JSON response
      const analysis = parseAnalysisResponse(content);

      return analysis;
    },
    { maxAttempts: 2, initialDelay: 2000 }
  );
}

/**
 * Parse and validate analysis response
 */
function parseAnalysisResponse(content: string): AnalysisResult {
  // Extract JSON from response (handle markdown code blocks)
  let jsonStr = content.trim();

  // Remove markdown code blocks if present
  if (jsonStr.startsWith('```')) {
    jsonStr = jsonStr.replace(/^```(?:json)?\n?/, '').replace(/\n?```$/, '');
  }

  try {
    const parsed = JSON.parse(jsonStr);

    // Validate required fields
    if (!parsed.business?.name) {
      throw new Error('Missing business name');
    }

    if (!parsed.redesignBrief) {
      throw new Error('Missing redesign brief');
    }

    // Set defaults for optional fields
    const analysis: AnalysisResult = {
      business: {
        name: parsed.business.name,
        type: parsed.business.type || 'other',
        tagline: parsed.business.tagline || undefined,
        description: parsed.business.description || undefined,
      },
      services: parsed.services || [],
      contact: {
        phone: parsed.contact?.phone || undefined,
        email: parsed.contact?.email || undefined,
        address: parsed.contact?.address || undefined,
        hours: parsed.contact?.hours || undefined,
      },
      testimonials: parsed.testimonials || [],
      currentDesign: {
        era: parsed.currentDesign?.era || 'unknown',
        issues: parsed.currentDesign?.issues || [],
        strengths: parsed.currentDesign?.strengths || [],
      },
      redesignBrief: {
        primaryColor: parsed.redesignBrief.primaryColor || '#2563EB',
        secondaryColor: parsed.redesignBrief.secondaryColor || '#1E293B',
        accentColor: parsed.redesignBrief.accentColor || '#F97316',
        typography: {
          headings: parsed.redesignBrief.typography?.headings || 'Inter',
          body: parsed.redesignBrief.typography?.body || 'Inter',
        },
        layout: parsed.redesignBrief.layout || 'hero-centric',
        sections: parsed.redesignBrief.sections || [
          'Hero',
          'Services',
          'About',
          'Contact',
        ],
      },
      branding: parsed.branding ? {
        logoUrl: parsed.branding.logoUrl || null,
        faviconUrl: parsed.branding.faviconUrl || null,
        preserveColors: parsed.branding.preserveColors ?? true,
        socialLinks: parsed.branding.socialLinks || {},
      } : undefined,
    };

    return analysis;
  } catch (error) {
    throw new AnalysisError(
      `Failed to parse analysis response: ${error instanceof Error ? error.message : 'Unknown error'}`
    );
  }
}
