/**
 * AI Image Generation Service
 * Primary: Nano Banana Pro (Google Gemini Image)
 * Fallback: Replicate Flux
 *
 * Enhanced with Skills Integration for improved prompt quality
 */

import type { SkillsService } from './skills-service';
import { createPromptCompiler, type ImagePromptContext } from './prompt-compiler';

const REPLICATE_API_URL = 'https://api.replicate.com/v1/predictions';
const NANOBANANA_API_URL = 'https://generativelanguage.googleapis.com/v1beta/openai/images/generations';

// Flux Schnell - Fast, high quality (fallback)
const FLUX_MODEL = 'black-forest-labs/flux-schnell';

interface GeneratedImage {
  url: string;
  type: 'hero' | 'product' | 'team' | 'about' | 'general';
  prompt: string;
  skillEnhanced?: boolean;
}

interface ImageGenerationRequest {
  type: 'hero' | 'product' | 'team' | 'about' | 'general';
  businessName: string;
  businessType: string;
  description?: string;
  brandColors?: string[];
  stylePreset?: string;
}

interface ImageGenerationOptions {
  skillsService?: SkillsService;
  projectId?: string;
}

/**
 * Generate images using Nano Banana Pro (primary) or Replicate Flux (fallback)
 * Enhanced with skill-based prompt compilation for improved quality
 */
export async function generateImages(
  apiKey: string,
  requests: ImageGenerationRequest[],
  r2Bucket: R2Bucket,
  projectId: string,
  nanoBananaKey?: string,
  options?: ImageGenerationOptions
): Promise<GeneratedImage[]> {
  const results: GeneratedImage[] = [];

  // Create prompt compiler if skills service provided
  const promptCompiler = options?.skillsService
    ? createPromptCompiler(options.skillsService)
    : null;

  for (const request of requests.slice(0, 5)) { // Limit to 5 images
    try {
      let prompt: string;
      let skillEnhanced = false;

      // Use skill-enhanced prompt if available
      if (promptCompiler) {
        try {
          const context: ImagePromptContext = {
            type: request.type,
            businessName: request.businessName,
            businessType: request.businessType,
            description: request.description,
            brandColors: request.brandColors,
            stylePreset: request.stylePreset,
          };
          prompt = await promptCompiler.compileImagePrompt(context);
          skillEnhanced = true;
          console.log(`[ImageGen] Using skill-enhanced prompt for ${request.type}`);
        } catch (e) {
          console.warn(`[ImageGen] Skill compilation failed, using default:`, e);
          prompt = buildImagePrompt(request);
        }
      } else {
        prompt = buildImagePrompt(request);
      }

      let imageUrl: string | null = null;

      // Try Nano Banana Pro first (better quality, ~$0.05/image)
      if (nanoBananaKey) {
        try {
          imageUrl = await generateWithNanoBanana(nanoBananaKey, prompt, request.type);
          console.log(`[ImageGen] Nano Banana success for ${request.type}`);
        } catch (e) {
          console.warn(`[ImageGen] Nano Banana failed, trying Replicate:`, e);
        }
      }

      // Fallback to Replicate Flux
      if (!imageUrl && apiKey) {
        imageUrl = await generateSingleImage(apiKey, prompt);
      }

      if (imageUrl) {
        // Store in R2
        const key = `${projectId}/generated/${request.type}-${Date.now()}.png`;
        const imageResponse = await fetch(imageUrl);

        if (imageResponse.ok) {
          const imageBuffer = await imageResponse.arrayBuffer();
          await r2Bucket.put(key, imageBuffer, {
            httpMetadata: { contentType: 'image/png' },
          });

          results.push({
            url: imageUrl,
            type: request.type,
            prompt,
            skillEnhanced,
          });

          // Track skill usage if available
          if (skillEnhanced && options?.skillsService && options?.projectId) {
            try {
              await options.skillsService.trackUsage(
                options.projectId,
                'skill_nanobanana',
                'image_gen'
              );
            } catch (e) {
              // Non-critical, just log
              console.warn('[ImageGen] Failed to track skill usage:', e);
            }
          }
        }
      }
    } catch (e) {
      console.warn(`Failed to generate ${request.type} image:`, e);
    }
  }

  return results;
}

/**
 * Generate image using Nano Banana Pro (Google Gemini Image)
 */
async function generateWithNanoBanana(
  apiKey: string,
  prompt: string,
  type: string
): Promise<string> {
  // Determine aspect ratio based on type
  const aspectRatios: Record<string, string> = {
    hero: '1792x1024',
    product: '1024x1024',
    team: '1024x1792',
    about: '1792x1024',
    general: '1024x1024',
  };

  const response = await fetch(NANOBANANA_API_URL, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model: 'gemini-2.0-flash-exp-image-generation',
      prompt: prompt,
      n: 1,
      size: aspectRatios[type] || '1024x1024',
    }),
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`Nano Banana API error: ${response.status} - ${errorText}`);
  }

  const data = await response.json() as { data: Array<{ url?: string; b64_json?: string }> };

  if (data.data[0]?.url) {
    return data.data[0].url;
  } else if (data.data[0]?.b64_json) {
    return `data:image/png;base64,${data.data[0].b64_json}`;
  }

  throw new Error('No image in Nano Banana response');
}

/**
 * Generate hero image with learned design patterns
 * Enhanced with skills-based prompt templates
 */
export async function generateEnhancedHeroImage(
  apiKey: string,
  businessName: string,
  businessType: string,
  brandColors: string[],
  designPatterns?: {
    style?: string;
    mood?: string;
    elements?: string[];
  },
  skillsService?: SkillsService
): Promise<string | null> {
  const primaryColor = brandColors[0] || '#6366F1';
  const secondaryColor = brandColors[1] || '#1E293B';

  let prompt: string;

  // Try to use skill-enhanced prompt
  if (skillsService) {
    try {
      const promptCompiler = createPromptCompiler(skillsService);
      prompt = await promptCompiler.compileImagePrompt({
        type: 'hero',
        businessName,
        businessType,
        brandColors,
        stylePreset: designPatterns?.style,
        additionalContext: designPatterns?.elements?.join(', '),
      });
      console.log('[ImageGen] Using skill-enhanced hero prompt');
    } catch (e) {
      console.warn('[ImageGen] Skill compilation failed for hero, using default');
      prompt = buildEnhancedHeroPrompt(businessName, businessType, brandColors, designPatterns);
    }
  } else {
    prompt = buildEnhancedHeroPrompt(businessName, businessType, brandColors, designPatterns);
  }

  try {
    return await generateWithNanoBanana(apiKey, prompt, 'hero');
  } catch (e) {
    console.error('[ImageGen] Enhanced hero generation failed:', e);
    return null;
  }
}

/**
 * Build enhanced hero prompt (fallback when skills unavailable)
 */
function buildEnhancedHeroPrompt(
  businessName: string,
  businessType: string,
  brandColors: string[],
  designPatterns?: {
    style?: string;
    mood?: string;
    elements?: string[];
  }
): string {
  const primaryColor = brandColors[0] || '#6366F1';
  const secondaryColor = brandColors[1] || '#1E293B';

  const styleGuide = designPatterns?.style || 'modern minimalist';
  const mood = designPatterns?.mood || 'professional';
  const elements = designPatterns?.elements?.join(', ') || 'abstract geometric shapes, glass morphism elements';

  return `Professional hero image for ${businessType} website called "${businessName}",
    ${styleGuide} web design aesthetic, clean composition,
    negative space on left side for text overlay,
    ${mood} atmosphere, brand colors ${primaryColor} and ${secondaryColor},
    featuring ${elements},
    gradient background transitioning from ${primaryColor} to darker shade,
    16:9 aspect ratio, publication-ready quality,
    modern corporate photography style, studio lighting,
    similar to Stripe, Linear, or Vercel website aesthetics`;
}

/**
 * Build a prompt for image generation based on context
 */
function buildImagePrompt(request: ImageGenerationRequest): string {
  const { type, businessName, businessType, description } = request;

  const baseStyle = 'professional photography, high quality, 4k, modern, clean';

  const prompts: Record<string, string> = {
    hero: `A stunning hero image for ${businessName}, a ${businessType} business. ${description || ''}. Wide landscape composition, dramatic lighting, ${baseStyle}`,

    product: `Professional product photography for ${businessName}. ${description || `${businessType} products`}. Clean white background, studio lighting, ${baseStyle}`,

    team: `Professional team photo for ${businessName}, a ${businessType} company. Diverse group of professionals in modern office setting, natural lighting, friendly expressions, ${baseStyle}`,

    about: `Modern office interior or workspace for ${businessName}, a ${businessType} business. Clean design, natural light, professional atmosphere, ${baseStyle}`,

    general: `Professional business image for ${businessName}, a ${businessType} company. ${description || ''}. ${baseStyle}`,
  };

  return prompts[type] || prompts.general;
}

/**
 * Generate a single image using Replicate
 */
async function generateSingleImage(apiKey: string, prompt: string): Promise<string | null> {
  try {
    // Create prediction
    const createResponse = await fetch(REPLICATE_API_URL, {
      method: 'POST',
      headers: {
        'Authorization': `Token ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        version: 'af1a68a271597b70c2a98a8b9e8e5d10c77d9e51e1c7f5e6e7e8e9e0e1e2e3e4',
        input: {
          prompt: prompt,
          go_fast: true,
          num_outputs: 1,
          aspect_ratio: '16:9',
          output_format: 'png',
          output_quality: 90,
        },
        model: FLUX_MODEL,
      }),
    });

    if (!createResponse.ok) {
      // Try alternative endpoint
      const altResponse = await fetch('https://api.replicate.com/v1/models/black-forest-labs/flux-schnell/predictions', {
        method: 'POST',
        headers: {
          'Authorization': `Token ${apiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          input: {
            prompt: prompt,
            go_fast: true,
            num_outputs: 1,
            aspect_ratio: '16:9',
            output_format: 'png',
          },
        }),
      });

      if (!altResponse.ok) {
        const error = await altResponse.text();
        throw new Error(`Replicate API error: ${error}`);
      }

      const prediction = await altResponse.json() as { id: string; urls: { get: string } };
      return await pollForResult(apiKey, prediction.urls.get || `${REPLICATE_API_URL}/${prediction.id}`);
    }

    const prediction = await createResponse.json() as { id: string; urls?: { get: string } };
    const statusUrl = prediction.urls?.get || `${REPLICATE_API_URL}/${prediction.id}`;

    return await pollForResult(apiKey, statusUrl);
  } catch (e) {
    console.error('Image generation failed:', e);
    return null;
  }
}

/**
 * Poll for prediction result
 */
async function pollForResult(apiKey: string, statusUrl: string): Promise<string | null> {
  const maxAttempts = 60; // 2 minutes max
  let attempts = 0;

  while (attempts < maxAttempts) {
    await sleep(2000);

    const statusResponse = await fetch(statusUrl, {
      headers: { 'Authorization': `Token ${apiKey}` },
    });

    if (!statusResponse.ok) {
      throw new Error('Failed to get prediction status');
    }

    const status = await statusResponse.json() as {
      status: string;
      output?: string | string[];
      error?: string;
    };

    if (status.status === 'succeeded') {
      const output = status.output;
      if (Array.isArray(output)) {
        return output[0];
      }
      return output || null;
    }

    if (status.status === 'failed') {
      throw new Error(status.error || 'Image generation failed');
    }

    attempts++;
  }

  throw new Error('Image generation timed out');
}

/**
 * Get stock images from Unsplash as fallback
 */
export async function getStockImages(
  accessKey: string,
  query: string,
  count: number = 5
): Promise<string[]> {
  try {
    const response = await fetch(
      `https://api.unsplash.com/search/photos?query=${encodeURIComponent(query)}&per_page=${count}&orientation=landscape`,
      {
        headers: {
          'Authorization': `Client-ID ${accessKey}`,
        },
      }
    );

    if (!response.ok) {
      throw new Error('Unsplash API error');
    }

    const data = await response.json() as {
      results: Array<{ urls: { regular: string } }>;
    };

    return data.results.map(r => r.urls.regular);
  } catch (e) {
    console.warn('Failed to fetch stock images:', e);
    return [];
  }
}

/**
 * Get curated stock images for business type
 */
export function getCuratedStockImages(businessType: string): Record<string, string> {
  const stockImages: Record<string, Record<string, string>> = {
    medical: {
      hero: 'https://images.unsplash.com/photo-1631217868264-e5b90bb7e133?w=1920&q=80',
      team: 'https://images.unsplash.com/photo-1582750433449-648ed127bb54?w=800&q=80',
      about: 'https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d?w=800&q=80',
    },
    dental: {
      hero: 'https://images.unsplash.com/photo-1629909613654-28e377c37b09?w=1920&q=80',
      team: 'https://images.unsplash.com/photo-1588776814546-1ffcf47267a5?w=800&q=80',
      about: 'https://images.unsplash.com/photo-1606811841689-23dfddce3e95?w=800&q=80',
    },
    restaurant: {
      hero: 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=1920&q=80',
      team: 'https://images.unsplash.com/photo-1577219491135-ce391730fb2c?w=800&q=80',
      about: 'https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=800&q=80',
    },
    retail: {
      hero: 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=1920&q=80',
      team: 'https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?w=800&q=80',
      about: 'https://images.unsplash.com/photo-1472851294608-062f824d29cc?w=800&q=80',
    },
    tech: {
      hero: 'https://images.unsplash.com/photo-1531297484001-80022131f5a1?w=1920&q=80',
      team: 'https://images.unsplash.com/photo-1522071820081-009f0129c71c?w=800&q=80',
      about: 'https://images.unsplash.com/photo-1497366216548-37526070297c?w=800&q=80',
    },
    default: {
      hero: 'https://images.unsplash.com/photo-1497366216548-37526070297c?w=1920&q=80',
      team: 'https://images.unsplash.com/photo-1552664730-d307ca884978?w=800&q=80',
      about: 'https://images.unsplash.com/photo-1497366811353-6870744d04b2?w=800&q=80',
    },
  };

  return stockImages[businessType] || stockImages.default;
}

function sleep(ms: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms));
}
