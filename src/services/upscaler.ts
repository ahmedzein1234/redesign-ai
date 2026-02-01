import { withRetry } from '../utils/retry';

interface UpscaledImage {
  originalUrl: string;
  upscaledUrl: string;
  type: 'logo' | 'hero' | 'product' | 'general';
}

interface ImageToUpscale {
  url: string;
  type: 'logo' | 'hero' | 'product' | 'general';
}

const REPLICATE_API_URL = 'https://api.replicate.com/v1/predictions';

/**
 * Upscale images using Real-ESRGAN via Replicate API
 */
export async function upscaleImages(
  replicateApiKey: string,
  images: ImageToUpscale[],
  r2Bucket: R2Bucket,
  projectId: string
): Promise<UpscaledImage[]> {
  const upscaled: UpscaledImage[] = [];

  // Limit to 5 images to avoid long processing times
  const imagesToProcess = images.slice(0, 5);

  for (const image of imagesToProcess) {
    try {
      const result = await upscaleSingleImage(replicateApiKey, image.url);

      if (result) {
        // Store upscaled image in R2
        const key = `${projectId}/upscaled/${image.type}-${Date.now()}.png`;
        const imageResponse = await fetch(result);

        if (imageResponse.ok) {
          const imageBuffer = await imageResponse.arrayBuffer();
          await r2Bucket.put(key, imageBuffer, {
            httpMetadata: { contentType: 'image/png' },
          });

          upscaled.push({
            originalUrl: image.url,
            upscaledUrl: key, // R2 key - will need to be converted to URL
            type: image.type,
          });
        }
      }
    } catch (e) {
      console.warn(`Failed to upscale image ${image.url}:`, e);
      // Continue with other images
    }
  }

  return upscaled;
}

/**
 * Upscale a single image using Real-ESRGAN
 */
async function upscaleSingleImage(
  apiKey: string,
  imageUrl: string
): Promise<string | null> {
  return withRetry(
    async () => {
      // Create prediction
      const createResponse = await fetch(REPLICATE_API_URL, {
        method: 'POST',
        headers: {
          'Authorization': `Token ${apiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          // Real-ESRGAN model for image upscaling
          version: 'f121d640bd286e1fdc67f9799164c1d5be36ff74576ee11c803ae5b665dd46aa',
          input: {
            image: imageUrl,
            scale: 2, // 2x upscale
            face_enhance: false,
          },
        }),
      });

      if (!createResponse.ok) {
        const error = await createResponse.text();
        throw new Error(`Replicate API error: ${error}`);
      }

      const prediction = await createResponse.json() as { id: string; status: string; output?: string };

      // Poll for completion (max 60 seconds)
      const maxAttempts = 30;
      let attempts = 0;

      while (attempts < maxAttempts) {
        await sleep(2000); // Wait 2 seconds between polls

        const statusResponse = await fetch(`${REPLICATE_API_URL}/${prediction.id}`, {
          headers: {
            'Authorization': `Token ${apiKey}`,
          },
        });

        if (!statusResponse.ok) {
          throw new Error('Failed to get prediction status');
        }

        const status = await statusResponse.json() as { status: string; output?: string; error?: string };

        if (status.status === 'succeeded' && status.output) {
          return status.output;
        }

        if (status.status === 'failed') {
          throw new Error(status.error || 'Upscaling failed');
        }

        attempts++;
      }

      throw new Error('Upscaling timed out');
    },
    { maxAttempts: 2, initialDelay: 1000 }
  );
}

/**
 * Extract images from HTML that are good candidates for upscaling
 */
export function extractImagesToUpscale(html: string, baseOrigin: string): ImageToUpscale[] {
  const images: ImageToUpscale[] = [];
  const seenUrls = new Set<string>();

  // Extract all img tags
  const imgRegex = /<img[^>]+src=["']([^"']+)["'][^>]*>/gi;
  let match;

  while ((match = imgRegex.exec(html)) !== null) {
    const src = match[0];
    const srcUrl = match[1];

    // Skip data URLs, SVGs, and tiny images
    if (srcUrl.startsWith('data:') || srcUrl.endsWith('.svg') || srcUrl.includes('icon')) {
      continue;
    }

    const fullUrl = resolveImageUrl(srcUrl, baseOrigin);
    if (!fullUrl || seenUrls.has(fullUrl)) continue;
    seenUrls.add(fullUrl);

    // Determine image type based on context
    const srcLower = src.toLowerCase();
    let type: 'logo' | 'hero' | 'product' | 'general' = 'general';

    if (srcLower.includes('logo') || srcLower.includes('brand')) {
      type = 'logo';
    } else if (srcLower.includes('hero') || srcLower.includes('banner') || srcLower.includes('header')) {
      type = 'hero';
    } else if (srcLower.includes('product') || srcLower.includes('item') || srcLower.includes('gallery')) {
      type = 'product';
    }

    images.push({ url: fullUrl, type });
  }

  // Also check for background images in style attributes
  const bgRegex = /background(?:-image)?:\s*url\(["']?([^"')]+)["']?\)/gi;

  while ((match = bgRegex.exec(html)) !== null) {
    const bgUrl = match[1];

    if (bgUrl.startsWith('data:') || bgUrl.endsWith('.svg')) {
      continue;
    }

    const fullUrl = resolveImageUrl(bgUrl, baseOrigin);
    if (!fullUrl || seenUrls.has(fullUrl)) continue;
    seenUrls.add(fullUrl);

    images.push({ url: fullUrl, type: 'hero' }); // Background images are usually hero/banner type
  }

  // Prioritize: logos first, then heroes, then products, then general
  return images.sort((a, b) => {
    const order = { logo: 0, hero: 1, product: 2, general: 3 };
    return order[a.type] - order[b.type];
  });
}

/**
 * Resolve relative image URL to absolute
 */
function resolveImageUrl(url: string, baseOrigin: string): string | null {
  try {
    if (url.startsWith('//')) {
      return 'https:' + url;
    }
    if (url.startsWith('/')) {
      return baseOrigin + url;
    }
    if (url.startsWith('http')) {
      return url;
    }
    return baseOrigin + '/' + url;
  } catch {
    return null;
  }
}

/**
 * Sleep helper
 */
function sleep(ms: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms));
}

/**
 * Alternative: Use free upscaling via imglarger API (no API key needed, but limited)
 */
export async function upscaleImageFree(imageUrl: string): Promise<string | null> {
  try {
    // Use waifu2x or similar free service as fallback
    // This is a simplified version - in production you'd want a more robust solution
    const response = await fetch('https://api.deepai.org/api/torch-srgan', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: `image=${encodeURIComponent(imageUrl)}`,
    });

    if (response.ok) {
      const result = await response.json() as { output_url?: string };
      return result.output_url || null;
    }
  } catch (e) {
    console.warn('Free upscaling failed:', e);
  }

  return null;
}
