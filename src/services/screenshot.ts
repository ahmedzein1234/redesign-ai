import { withRetry } from '../utils/retry';
import { ScreenshotError } from '../utils/errors';
import type { Bindings } from '../types';

interface ScreenshotResult {
  buffer: ArrayBuffer;
  contentType: string;
}

const CF_API_BASE = 'https://api.cloudflare.com/client/v4';

/**
 * Capture screenshot using available methods
 */
export async function captureScreenshot(
  env: Bindings,
  url: string
): Promise<ScreenshotResult> {
  const accountId = env.CF_ACCOUNT_ID || '30889833b758289ed11d528faad9b6fb';
  const apiToken = env.CF_API_TOKEN;

  // If we have CF API token, try Browser Rendering REST API first
  if (apiToken) {
    try {
      return await captureWithBrowserRendering(accountId, apiToken, url);
    } catch (e) {
      console.warn('Browser Rendering failed, trying fallback:', e);
    }
  }

  // Try thum.io (generous free tier)
  try {
    return await captureWithThumio(url);
  } catch (e) {
    console.warn('Thum.io failed:', e);
  }

  // Try urlbox free tier
  try {
    return await captureWithUrlbox(url);
  } catch (e) {
    console.warn('Urlbox failed:', e);
  }

  // Final fallback - generate a placeholder
  return generatePlaceholderScreenshot(url);
}

/**
 * Use Cloudflare Browser Rendering REST API
 */
async function captureWithBrowserRendering(
  accountId: string,
  apiToken: string,
  url: string
): Promise<ScreenshotResult> {
  return withRetry(
    async () => {
      const response = await fetch(
        `${CF_API_BASE}/accounts/${accountId}/browser-rendering/screenshot`,
        {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${apiToken}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            url,
            viewport: {
              width: 1440,
              height: 900,
            },
            fullPage: true,
            screenshotOptions: {
              type: 'png',
            },
            gotoOptions: {
              waitUntil: 'networkidle0',
              timeout: 30000,
            },
          }),
        }
      );

      if (!response.ok) {
        const errorText = await response.text();
        throw new ScreenshotError(
          `Browser Rendering API failed: ${response.status} - ${errorText}`
        );
      }

      const buffer = await response.arrayBuffer();

      if (buffer.byteLength < 1000) {
        throw new ScreenshotError('Screenshot too small - likely failed');
      }

      return {
        buffer,
        contentType: 'image/png',
      };
    },
    { maxAttempts: 2, initialDelay: 2000 }
  );
}

/**
 * Use thum.io free screenshot API
 */
async function captureWithThumio(url: string): Promise<ScreenshotResult> {
  return withRetry(
    async () => {
      // thum.io provides free screenshots
      const encodedUrl = encodeURIComponent(url);
      const screenshotUrl = `https://image.thum.io/get/width/1440/crop/900/noanimate/${encodedUrl}`;

      const response = await fetch(screenshotUrl, {
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/120.0.0.0',
        },
      });

      if (!response.ok) {
        throw new ScreenshotError(`Thum.io failed: ${response.status}`);
      }

      const buffer = await response.arrayBuffer();

      if (buffer.byteLength < 1000) {
        throw new ScreenshotError('Screenshot too small');
      }

      return {
        buffer,
        contentType: response.headers.get('content-type') || 'image/png',
      };
    },
    { maxAttempts: 2, initialDelay: 1000 }
  );
}

/**
 * Use urlbox free tier
 */
async function captureWithUrlbox(url: string): Promise<ScreenshotResult> {
  return withRetry(
    async () => {
      const encodedUrl = encodeURIComponent(url);
      // Free public endpoint
      const screenshotUrl = `https://api.urlbox.io/v1/render?url=${encodedUrl}&width=1440&height=900&format=png`;

      const response = await fetch(screenshotUrl);

      if (!response.ok) {
        throw new ScreenshotError(`Urlbox failed: ${response.status}`);
      }

      const buffer = await response.arrayBuffer();

      return {
        buffer,
        contentType: 'image/png',
      };
    },
    { maxAttempts: 1, initialDelay: 1000 }
  );
}

/**
 * Generate a placeholder "screenshot" when all methods fail
 * This allows the pipeline to continue with analysis based on scraped content
 */
function generatePlaceholderScreenshot(url: string): ScreenshotResult {
  // Create a simple SVG placeholder
  const domain = new URL(url).hostname;
  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" width="1440" height="900">
      <rect width="100%" height="100%" fill="#f3f4f6"/>
      <rect x="0" y="0" width="100%" height="60" fill="#1f2937"/>
      <text x="720" y="35" font-family="Arial" font-size="20" fill="white" text-anchor="middle">${domain}</text>
      <text x="720" y="450" font-family="Arial" font-size="24" fill="#6b7280" text-anchor="middle">Screenshot capture unavailable</text>
      <text x="720" y="490" font-family="Arial" font-size="16" fill="#9ca3af" text-anchor="middle">Analysis will proceed using scraped content</text>
    </svg>
  `;

  const encoder = new TextEncoder();
  const buffer = encoder.encode(svg).buffer;

  return {
    buffer,
    contentType: 'image/svg+xml',
  };
}

/**
 * Store screenshot in R2 and return the key
 */
export async function storeScreenshot(
  assets: R2Bucket,
  projectId: string,
  screenshot: ScreenshotResult
): Promise<{ key: string; url: string }> {
  const ext = screenshot.contentType.includes('svg') ? 'svg' : 'png';
  const key = `screenshots/${projectId}.${ext}`;

  await assets.put(key, screenshot.buffer, {
    httpMetadata: {
      contentType: screenshot.contentType,
    },
  });

  return {
    key,
    url: key,
  };
}

/**
 * Get screenshot from R2
 */
export async function getScreenshot(
  assets: R2Bucket,
  key: string
): Promise<ArrayBuffer | null> {
  const object = await assets.get(key);
  if (!object) return null;
  return object.arrayBuffer();
}

/**
 * Delete screenshot from R2
 */
export async function deleteScreenshot(
  assets: R2Bucket,
  key: string
): Promise<void> {
  await assets.delete(key);
}
