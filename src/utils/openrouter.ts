/**
 * OpenRouter API Client
 * Unified client for Kimi K2.5 (vision/assets) and Claude (code generation)
 */

// Model constants
export const MODELS = {
  // Kimi K2.5 - Native multimodal, great for vision and graphics
  VISION: 'moonshotai/kimi-k2.5',
  ASSETS: 'moonshotai/kimi-k2.5',
  VALIDATION: 'moonshotai/kimi-k2.5',

  // Claude 3.5 Sonnet - Superior code generation
  CODE: 'anthropic/claude-3.5-sonnet',

  // Fallback - Gemini for fast tasks
  FAST: 'google/gemini-2.0-flash-001',
} as const;

export type ModelType = keyof typeof MODELS;

// Pricing info (per million tokens)
export const PRICING = {
  'moonshotai/kimi-k2.5': { input: 0.50, output: 2.80 },
  'anthropic/claude-3.5-sonnet': { input: 3.00, output: 15.00 },
  'google/gemini-2.0-flash-001': { input: 0.10, output: 0.40 },
} as const;

// Recommended temperatures
export const TEMPERATURES = {
  'moonshotai/kimi-k2.5': {
    instant: 0.6,
    thinking: 1.0,
    validation: 0.3,
  },
  'anthropic/claude-3.5-sonnet': {
    code: 0.7,
    creative: 0.9,
  },
} as const;

const OPENROUTER_API_URL = 'https://openrouter.ai/api/v1/chat/completions';

export interface Message {
  role: 'system' | 'user' | 'assistant';
  content: string | MessageContent[];
}

export interface MessageContent {
  type: 'text' | 'image_url';
  text?: string;
  image_url?: {
    url: string;
  };
}

export interface OpenRouterOptions {
  model: string;
  messages: Message[];
  temperature?: number;
  max_tokens?: number;
  top_p?: number;
}

export interface OpenRouterResponse {
  id: string;
  choices: Array<{
    message: {
      role: string;
      content: string;
    };
    finish_reason: string;
  }>;
  usage?: {
    prompt_tokens: number;
    completion_tokens: number;
    total_tokens: number;
  };
  error?: {
    message: string;
    code?: string;
  };
}

/**
 * Call OpenRouter API with unified interface
 */
export async function callOpenRouter(
  apiKey: string,
  options: OpenRouterOptions
): Promise<OpenRouterResponse> {
  const {
    model,
    messages,
    temperature = 0.6,
    max_tokens = 4096,
    top_p = 0.95,
  } = options;

  const response = await fetch(OPENROUTER_API_URL, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
      'HTTP-Referer': 'https://redesign.ai',
      'X-Title': 'ReDesign.ai',
    },
    body: JSON.stringify({
      model,
      messages,
      temperature,
      max_tokens,
      top_p,
    }),
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`OpenRouter API error: ${response.status} - ${errorText}`);
  }

  const data = await response.json() as OpenRouterResponse;

  if (data.error) {
    throw new Error(`OpenRouter error: ${data.error.message}`);
  }

  return data;
}

/**
 * Call Kimi K2.5 with vision (screenshot analysis)
 */
export async function callKimiVision(
  apiKey: string,
  prompt: string,
  imageBase64: string,
  contentType: string = 'image/png',
  options?: { temperature?: number; max_tokens?: number }
): Promise<string> {
  const response = await callOpenRouter(apiKey, {
    model: MODELS.VISION,
    messages: [{
      role: 'user',
      content: [
        {
          type: 'image_url',
          image_url: {
            url: `data:${contentType};base64,${imageBase64}`,
          },
        },
        {
          type: 'text',
          text: prompt,
        },
      ],
    }],
    temperature: options?.temperature ?? TEMPERATURES['moonshotai/kimi-k2.5'].instant,
    max_tokens: options?.max_tokens ?? 4096,
  });

  return response.choices[0]?.message?.content ?? '';
}

/**
 * Call Kimi K2.5 for asset generation (SVG, CSS)
 */
export async function callKimiAssets(
  apiKey: string,
  prompt: string,
  referenceImage?: string,
  options?: { temperature?: number; max_tokens?: number }
): Promise<string> {
  const content: MessageContent[] = [];

  if (referenceImage) {
    content.push({
      type: 'image_url',
      image_url: {
        url: referenceImage.startsWith('data:')
          ? referenceImage
          : `data:image/png;base64,${referenceImage}`,
      },
    });
  }

  content.push({
    type: 'text',
    text: prompt,
  });

  const response = await callOpenRouter(apiKey, {
    model: MODELS.ASSETS,
    messages: [{ role: 'user', content }],
    temperature: options?.temperature ?? 0.5,
    max_tokens: options?.max_tokens ?? 8000,
  });

  return response.choices[0]?.message?.content ?? '';
}

/**
 * Call Claude for HTML/code generation
 */
export async function callClaude(
  apiKey: string,
  systemPrompt: string,
  userPrompt: string,
  options?: { temperature?: number; max_tokens?: number }
): Promise<string> {
  const response = await callOpenRouter(apiKey, {
    model: MODELS.CODE,
    messages: [
      { role: 'system', content: systemPrompt },
      { role: 'user', content: userPrompt },
    ],
    temperature: options?.temperature ?? TEMPERATURES['anthropic/claude-3.5-sonnet'].code,
    max_tokens: options?.max_tokens ?? 16000,
  });

  return response.choices[0]?.message?.content ?? '';
}

/**
 * Call Kimi K2.5 for validation
 */
export async function callKimiValidation(
  apiKey: string,
  prompt: string,
  screenshotBase64: string,
  options?: { temperature?: number }
): Promise<string> {
  const response = await callOpenRouter(apiKey, {
    model: MODELS.VALIDATION,
    messages: [{
      role: 'user',
      content: [
        {
          type: 'image_url',
          image_url: {
            url: `data:image/png;base64,${screenshotBase64}`,
          },
        },
        {
          type: 'text',
          text: prompt,
        },
      ],
    }],
    temperature: options?.temperature ?? TEMPERATURES['moonshotai/kimi-k2.5'].validation,
    max_tokens: 2000,
  });

  return response.choices[0]?.message?.content ?? '';
}

/**
 * Extract JSON from response (handles markdown code blocks)
 */
export function extractJSON<T>(content: string): T {
  let jsonStr = content.trim();

  // Remove markdown code blocks
  if (jsonStr.startsWith('```')) {
    jsonStr = jsonStr.replace(/^```(?:json)?\n?/, '').replace(/\n?```$/, '');
  }

  return JSON.parse(jsonStr);
}

/**
 * Extract SVG from response
 */
export function extractSVG(content: string): string {
  // Try to find SVG tags
  const svgMatch = content.match(/<svg[^>]*>[\s\S]*?<\/svg>/i);
  if (svgMatch) {
    return svgMatch[0];
  }

  // Check if content is already clean SVG
  if (content.trim().startsWith('<svg')) {
    return content.trim();
  }

  // Try to extract from code block
  const codeBlockMatch = content.match(/```(?:svg|xml)?\n?([\s\S]*?)\n?```/);
  if (codeBlockMatch) {
    return codeBlockMatch[1].trim();
  }

  throw new Error('No valid SVG found in response');
}
