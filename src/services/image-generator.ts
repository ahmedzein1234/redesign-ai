/**
 * AI Image Generation Service using Replicate
 */

const REPLICATE_API_URL = 'https://api.replicate.com/v1/predictions';

// Flux Schnell - Fast, high quality
const FLUX_MODEL = 'black-forest-labs/flux-schnell';
const FLUX_VERSION = 'bf53bdb93d739c9c915091f7b22f78e6e4d65383b0a1d7a9e3e6e3e6e3e6e3e6';

interface GeneratedImage {
  url: string;
  type: 'hero' | 'product' | 'team' | 'about' | 'general';
  prompt: string;
}

interface ImageGenerationRequest {
  type: 'hero' | 'product' | 'team' | 'about' | 'general';
  businessName: string;
  businessType: string;
  description?: string;
}

/**
 * Generate images using Replicate's Flux model
 */
export async function generateImages(
  apiKey: string,
  requests: ImageGenerationRequest[],
  r2Bucket: R2Bucket,
  projectId: string
): Promise<GeneratedImage[]> {
  const results: GeneratedImage[] = [];

  for (const request of requests.slice(0, 5)) { // Limit to 5 images
    try {
      const prompt = buildImagePrompt(request);
      const imageUrl = await generateSingleImage(apiKey, prompt);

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
            url: imageUrl, // Use Replicate URL directly (temporary)
            type: request.type,
            prompt,
          });
        }
      }
    } catch (e) {
      console.warn(`Failed to generate ${request.type} image:`, e);
    }
  }

  return results;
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
