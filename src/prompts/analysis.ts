import type { BusinessType } from '../types';

interface BrandAssets {
  logos: string[];
  favicon: string | null;
  colors: string[];
  fonts: string[];
  socialLinks: Record<string, string>;
}

/**
 * Generate analysis prompt for Claude Vision
 */
export function getAnalysisPrompt(
  businessType: BusinessType,
  scrapedContent?: string,
  branding?: BrandAssets
): string {
  const contentContext = scrapedContent
    ? `\n\nAdditionally, here is the text content scraped from the website:\n\`\`\`\n${scrapedContent.slice(0, 8000)}\n\`\`\``
    : '';

  const brandingContext = branding
    ? `\n\nEXTRACTED BRANDING (USE THESE TO PRESERVE BRAND IDENTITY):
- Logo URLs found: ${branding.logos.length > 0 ? branding.logos.join(', ') : 'None found'}
- Favicon: ${branding.favicon || 'None found'}
- Brand Colors extracted from CSS: ${branding.colors.length > 0 ? branding.colors.join(', ') : 'None found'}
- Fonts used: ${branding.fonts.length > 0 ? branding.fonts.join(', ') : 'None found'}
- Social Links: ${Object.keys(branding.socialLinks).length > 0 ? JSON.stringify(branding.socialLinks) : 'None found'}`
    : '';

  return `You are an expert web designer and UX analyst. Analyze this website screenshot for a ${businessType} business.

Your task is to extract information and create a comprehensive redesign brief.
${brandingContext}
${contentContext}

Analyze the screenshot and provide a JSON response with the following structure:

{
  "business": {
    "name": "The actual business name from the website",
    "type": "${businessType}",
    "tagline": "Their tagline or slogan if visible",
    "description": "Brief description of what they do"
  },
  "services": [
    "List of services/products offered (extract from content)"
  ],
  "contact": {
    "phone": "Phone number if visible",
    "email": "Email if visible",
    "address": "Address if visible",
    "hours": "Business hours if visible"
  },
  "testimonials": [
    {
      "text": "Any testimonial or review text visible",
      "author": "Author name if available"
    }
  ],
  "currentDesign": {
    "era": "Approximate design era (e.g., '2005-2010', '2015-2018', 'early-2020s')",
    "issues": [
      "List specific design problems (outdated fonts, poor mobile design, cluttered layout, etc.)"
    ],
    "strengths": [
      "Any positive aspects to preserve"
    ]
  },
  "redesignBrief": {
    "primaryColor": "#HEXCODE - USE EXTRACTED BRAND COLOR if available, otherwise suggest modern color for ${businessType}",
    "secondaryColor": "#HEXCODE - USE EXTRACTED BRAND COLOR if available, otherwise complementary secondary",
    "accentColor": "#HEXCODE - accent for CTAs and highlights",
    "typography": {
      "headings": "USE EXTRACTED FONT if available, otherwise suggest Google Font (e.g., 'Inter', 'Poppins')",
      "body": "USE EXTRACTED FONT if available, otherwise suggest Google Font for body"
    },
    "layout": "Suggested layout approach (e.g., 'hero-centric', 'card-based', 'minimalist')",
    "sections": [
      "Ordered list of recommended sections for the new design"
    ]
  },
  "branding": {
    "logoUrl": "The primary logo URL from extracted branding (or null if none)",
    "faviconUrl": "Favicon URL from extracted branding",
    "preserveColors": true/false - whether the extracted colors should be preserved,
    "socialLinks": {} - social media links from extracted branding
  }
}

IMPORTANT RULES:
1. Extract REAL content from the website - do not make up business names or services
2. If you can't see certain information, use null instead of guessing
3. PRESERVE BRAND IDENTITY: If brand colors were extracted, use them as primary/secondary colors
4. PRESERVE FONTS: If custom fonts were extracted, use them in typography recommendations
5. Keep the design brief modern but not trendy - aim for timeless professionalism
6. Include the original logo URL if found in the branding section
7. Response must be valid JSON only - no additional text`;
}

/**
 * System prompt for analysis
 */
export const ANALYSIS_SYSTEM_PROMPT = `You are an expert web designer specializing in modern, conversion-focused website redesigns.
You have 15+ years of experience in UX/UI design and understand what makes websites effective for different industries.
Your analysis is thorough, practical, and focused on creating beautiful yet functional designs.
Always respond with valid JSON only.`;
