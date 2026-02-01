/**
 * Asset Generator Service
 * Uses Kimi K2.5 via OpenRouter to generate SVG assets for redesigns
 */

import { callKimiAssets, extractJSON, extractSVG } from '../utils/openrouter';
import {
  LOGO_PROMPT,
  getIconsPrompt,
  getBackgroundsPrompt,
  getFaviconPrompt,
  getHeroIllustrationPrompt,
  getSocialIconsPrompt,
  getDecorativeElementsPrompt,
} from '../prompts/assets';
import { withRetry } from '../utils/retry';
import type { AnalysisResult } from '../types';

/**
 * Asset needs based on analysis
 */
export interface AssetNeeds {
  logo?: boolean;
  logoReferenceImage?: string;
  icons?: string[];
  backgrounds?: boolean;
  favicon?: boolean;
  heroIllustration?: boolean;
  socialIcons?: string[];
  decorativeElements?: boolean;
}

/**
 * Generated assets result
 */
export interface GeneratedAssets {
  logo?: {
    svg: string;
    colors: string[];
  };
  icons?: Record<string, string>;
  backgrounds?: {
    gradient: string;
    blob: string;
    noise: string;
    wave: string;
  };
  favicon?: string;
  heroIllustration?: string;
  socialIcons?: Record<string, string>;
  decorativeElements?: Record<string, string>;
}

/**
 * Determine what assets are needed based on analysis
 */
export function determineAssetNeeds(analysis: AnalysisResult): AssetNeeds {
  const needs: AssetNeeds = {};

  // Need logo recreation if original is low quality or missing
  if (!analysis.branding?.logoUrl) {
    needs.logo = true;
  }

  // Always generate icons for common UI elements
  needs.icons = ['home', 'phone', 'email', 'location', 'menu', 'close', 'arrow-right', 'check'];

  // Add service-specific icons
  if (analysis.business.type === 'medical' || analysis.business.type === 'dental') {
    needs.icons.push('calendar', 'clock', 'user', 'heart');
  } else if (analysis.business.type === 'realestate') {
    needs.icons.push('home', 'key', 'search', 'map');
  } else if (analysis.business.type === 'restaurant') {
    needs.icons.push('utensils', 'clock', 'star', 'phone');
  }

  // Always need background assets for modern design
  needs.backgrounds = true;

  // Always need favicon
  needs.favicon = true;

  // Check for social links
  const socialLinks = analysis.branding?.socialLinks || {};
  const socialPlatforms = Object.keys(socialLinks);
  if (socialPlatforms.length > 0) {
    needs.socialIcons = socialPlatforms;
  }

  return needs;
}

/**
 * Generate all needed assets using Kimi K2.5
 */
export async function generateAssets(
  apiKey: string,
  analysis: AnalysisResult,
  needs: AssetNeeds
): Promise<GeneratedAssets> {
  const assets: GeneratedAssets = {};
  const colors = [
    analysis.redesignBrief.primaryColor,
    analysis.redesignBrief.secondaryColor,
    analysis.redesignBrief.accentColor,
  ];

  // Generate assets in parallel where possible
  const tasks: Promise<void>[] = [];

  // Logo generation
  if (needs.logo && needs.logoReferenceImage) {
    tasks.push(
      generateLogo(apiKey, needs.logoReferenceImage).then((result) => {
        assets.logo = result;
      })
    );
  }

  // Icon set generation
  if (needs.icons && needs.icons.length > 0) {
    tasks.push(
      generateIcons(apiKey, needs.icons, colors).then((result) => {
        assets.icons = result;
      })
    );
  }

  // Background assets
  if (needs.backgrounds) {
    tasks.push(
      generateBackgrounds(apiKey, colors, analysis.business.type).then((result) => {
        assets.backgrounds = result;
      })
    );
  }

  // Favicon
  if (needs.favicon) {
    tasks.push(
      generateFavicon(apiKey, analysis.business.name, colors[0], analysis.business.type).then(
        (result) => {
          assets.favicon = result;
        }
      )
    );
  }

  // Social icons
  if (needs.socialIcons && needs.socialIcons.length > 0) {
    tasks.push(
      generateSocialIcons(apiKey, needs.socialIcons, colors[0]).then((result) => {
        assets.socialIcons = result;
      })
    );
  }

  // Wait for all asset generation to complete
  await Promise.allSettled(tasks);

  return assets;
}

/**
 * Generate logo SVG from reference image
 */
async function generateLogo(
  apiKey: string,
  referenceImage: string
): Promise<{ svg: string; colors: string[] }> {
  return withRetry(
    async () => {
      const response = await callKimiAssets(apiKey, LOGO_PROMPT, referenceImage, {
        temperature: 0.4,
        max_tokens: 4000,
      });

      const svg = extractSVG(response);

      // Extract colors from the SVG
      const colorMatches = svg.match(/#[0-9A-Fa-f]{6}|#[0-9A-Fa-f]{3}/g) || [];
      const colors = [...new Set(colorMatches)];

      return { svg, colors };
    },
    { maxAttempts: 2, initialDelay: 1000 }
  );
}

/**
 * Generate icon set
 */
async function generateIcons(
  apiKey: string,
  iconList: string[],
  colors: string[]
): Promise<Record<string, string>> {
  return withRetry(
    async () => {
      const prompt = getIconsPrompt(iconList, colors);
      const response = await callKimiAssets(apiKey, prompt, undefined, {
        temperature: 0.5,
        max_tokens: 8000,
      });

      return extractJSON<Record<string, string>>(response);
    },
    { maxAttempts: 2, initialDelay: 1000 }
  );
}

/**
 * Generate background assets
 */
async function generateBackgrounds(
  apiKey: string,
  colors: string[],
  businessType: string
): Promise<{ gradient: string; blob: string; noise: string; wave: string }> {
  return withRetry(
    async () => {
      // Map business type to style
      const styleMap: Record<string, string> = {
        medical: 'healthcare, clean, professional',
        dental: 'healthcare, friendly, clean',
        veterinary: 'friendly, warm, caring',
        realestate: 'professional, trustworthy, modern',
        legal: 'professional, serious, trustworthy',
        physio: 'active, healthy, professional',
        restaurant: 'warm, inviting, appetizing',
        retail: 'modern, dynamic, engaging',
        other: 'modern, professional, clean',
      };

      const style = styleMap[businessType] || styleMap.other;
      const prompt = getBackgroundsPrompt(colors, style);
      const response = await callKimiAssets(apiKey, prompt, undefined, {
        temperature: 0.6,
        max_tokens: 6000,
      });

      return extractJSON<{ gradient: string; blob: string; noise: string; wave: string }>(response);
    },
    { maxAttempts: 2, initialDelay: 1000 }
  );
}

/**
 * Generate favicon
 */
async function generateFavicon(
  apiKey: string,
  businessName: string,
  color: string,
  businessType: string
): Promise<string> {
  return withRetry(
    async () => {
      const prompt = getFaviconPrompt(businessName, color, businessType);
      const response = await callKimiAssets(apiKey, prompt, undefined, {
        temperature: 0.4,
        max_tokens: 2000,
      });

      return extractSVG(response);
    },
    { maxAttempts: 2, initialDelay: 1000 }
  );
}

/**
 * Generate social media icons
 */
async function generateSocialIcons(
  apiKey: string,
  platforms: string[],
  color: string
): Promise<Record<string, string>> {
  return withRetry(
    async () => {
      const prompt = getSocialIconsPrompt(platforms, color);
      const response = await callKimiAssets(apiKey, prompt, undefined, {
        temperature: 0.3,
        max_tokens: 4000,
      });

      return extractJSON<Record<string, string>>(response);
    },
    { maxAttempts: 2, initialDelay: 1000 }
  );
}

/**
 * Generate hero illustration
 */
export async function generateHeroIllustration(
  apiKey: string,
  businessType: string,
  colors: string[]
): Promise<string> {
  return withRetry(
    async () => {
      const prompt = getHeroIllustrationPrompt(businessType, colors);
      const response = await callKimiAssets(apiKey, prompt, undefined, {
        temperature: 0.7,
        max_tokens: 6000,
      });

      return extractSVG(response);
    },
    { maxAttempts: 2, initialDelay: 1000 }
  );
}

/**
 * Generate decorative elements
 */
export async function generateDecorativeElements(
  apiKey: string,
  colors: string[],
  style: string
): Promise<Record<string, string>> {
  return withRetry(
    async () => {
      const prompt = getDecorativeElementsPrompt(colors, style);
      const response = await callKimiAssets(apiKey, prompt, undefined, {
        temperature: 0.6,
        max_tokens: 4000,
      });

      return extractJSON<Record<string, string>>(response);
    },
    { maxAttempts: 2, initialDelay: 1000 }
  );
}

/**
 * Store generated assets in R2
 */
export async function storeAssets(
  bucket: R2Bucket,
  projectId: string,
  assets: GeneratedAssets
): Promise<Record<string, string>> {
  const storedUrls: Record<string, string> = {};

  // Store logo
  if (assets.logo?.svg) {
    const key = `${projectId}/logo.svg`;
    await bucket.put(key, assets.logo.svg, {
      httpMetadata: { contentType: 'image/svg+xml' },
    });
    storedUrls.logo = key;
  }

  // Store favicon
  if (assets.favicon) {
    const key = `${projectId}/favicon.svg`;
    await bucket.put(key, assets.favicon, {
      httpMetadata: { contentType: 'image/svg+xml' },
    });
    storedUrls.favicon = key;
  }

  // Store icons as JSON
  if (assets.icons) {
    const key = `${projectId}/icons.json`;
    await bucket.put(key, JSON.stringify(assets.icons), {
      httpMetadata: { contentType: 'application/json' },
    });
    storedUrls.icons = key;
  }

  // Store backgrounds as JSON
  if (assets.backgrounds) {
    const key = `${projectId}/backgrounds.json`;
    await bucket.put(key, JSON.stringify(assets.backgrounds), {
      httpMetadata: { contentType: 'application/json' },
    });
    storedUrls.backgrounds = key;
  }

  // Store social icons as JSON
  if (assets.socialIcons) {
    const key = `${projectId}/social-icons.json`;
    await bucket.put(key, JSON.stringify(assets.socialIcons), {
      httpMetadata: { contentType: 'application/json' },
    });
    storedUrls.socialIcons = key;
  }

  return storedUrls;
}
