import { callKimiValidation, extractJSON } from '../utils/openrouter';
import { withRetry } from '../utils/retry';
import type { ValidationResult, AnalysisResult } from '../types';

/**
 * Visual validation result from Kimi K2.5
 */
export interface VisualValidationResult {
  scores: {
    logo: number;
    businessName: number;
    contactInfo: number;
    noPlaceholders: number;
    noGenericPhrases: number;
    mobileResponsive: number;
    visualQuality: number;
    humanFeel: number;
  };
  overallScore: number;
  issues: string[];
  passed: boolean;
  suggestions: string[];
}

/**
 * Validate generated HTML using Kimi K2.5 vision
 */
export async function validateWithVision(
  apiKey: string,
  screenshotBase64: string,
  analysis: AnalysisResult
): Promise<VisualValidationResult> {
  return withRetry(
    async () => {
      const prompt = `Validate this generated website design against the original requirements.

Original Business: "${analysis.business.name}"
Business Type: ${analysis.business.type}
Expected Contact: ${analysis.contact.email || 'N/A'}, ${analysis.contact.phone || 'N/A'}

Check and score (1-10) each criterion:
1. Logo present and looks professional
2. Business name "${analysis.business.name}" is visible and prominent
3. Contact information is complete and visible
4. No placeholder text (lorem ipsum, [insert], etc.)
5. No generic AI phrases ("cutting-edge", "world-class", etc.)
6. Mobile responsive layout (proper spacing, readable)
7. Visual quality and modern aesthetics
8. Human feel (not overly perfect/AI-looking, has personality)

Return ONLY this JSON structure:
{
  "scores": {
    "logo": 8,
    "businessName": 10,
    "contactInfo": 7,
    "noPlaceholders": 10,
    "noGenericPhrases": 9,
    "mobileResponsive": 8,
    "visualQuality": 8,
    "humanFeel": 7
  },
  "overallScore": 8.4,
  "issues": ["List any problems found"],
  "passed": true,
  "suggestions": ["Any improvements needed"]
}

Be critical but fair. A score of 7+ in all areas = passed.`;

      const response = await callKimiValidation(apiKey, prompt, screenshotBase64, {
        temperature: 0.3,
      });

      const result = extractJSON<VisualValidationResult>(response);

      // Ensure passed is based on scores
      const allScores = Object.values(result.scores);
      result.passed = allScores.every((score) => score >= 7) && result.overallScore >= 7;

      return result;
    },
    { maxAttempts: 2, initialDelay: 1000 }
  );
}

/**
 * Validate generated HTML (text-based)
 */
export function validateHtml(
  html: string,
  analysis: AnalysisResult
): ValidationResult {
  const errors: string[] = [];
  const warnings: string[] = [];

  // Check minimum length
  if (html.length < 5000) {
    errors.push('HTML content too short (minimum 5000 characters)');
  }

  // Check for DOCTYPE
  if (!html.toLowerCase().includes('<!doctype html>')) {
    errors.push('Missing DOCTYPE declaration');
  }

  // Check for placeholder text
  const placeholderPatterns = [
    /lorem ipsum/i,
    /\[insert/i,
    /\[your/i,
    /\[company/i,
    /\[business/i,
    /example\.com/i,
    /placeholder/i,
    /xxx+/i,
    /\.\.\.\s*$/m,
    /TODO/i,
    /FIXME/i,
  ];

  for (const pattern of placeholderPatterns) {
    if (pattern.test(html)) {
      errors.push(`Contains placeholder text: ${pattern.source}`);
    }
  }

  // Check for generic AI patterns
  const aiPatterns = [
    /Welcome to our website/i,
    /We are a leading/i,
    /Our team of experts/i,
    /cutting-edge solutions/i,
    /state-of-the-art/i,
    /best-in-class/i,
    /world-class/i,
    /industry-leading/i,
  ];

  for (const pattern of aiPatterns) {
    if (pattern.test(html)) {
      warnings.push(`Contains generic AI phrase: ${pattern.source}`);
    }
  }

  // Check for business name
  if (analysis.business.name) {
    const businessNamePattern = new RegExp(
      escapeRegex(analysis.business.name),
      'i'
    );
    if (!businessNamePattern.test(html)) {
      errors.push(`Business name "${analysis.business.name}" not found in HTML`);
    }
  }

  // Check for contact info if available
  if (analysis.contact.phone) {
    const phoneClean = analysis.contact.phone.replace(/\D/g, '');
    if (phoneClean.length >= 10 && !html.includes(phoneClean.slice(-10))) {
      warnings.push('Phone number not found in HTML');
    }
  }

  if (analysis.contact.email) {
    if (!html.toLowerCase().includes(analysis.contact.email.toLowerCase())) {
      warnings.push('Email not found in HTML');
    }
  }

  // Check for mobile responsiveness
  if (!html.includes('viewport')) {
    errors.push('Missing viewport meta tag for mobile responsiveness');
  }

  // Check for Tailwind CSS
  if (!html.includes('tailwindcss') && !html.includes('tailwind')) {
    warnings.push('Tailwind CSS CDN not found');
  }

  // Check for semantic HTML
  const semanticTags = ['<header', '<main', '<footer', '<nav', '<section'];
  const missingSemantic = semanticTags.filter(
    (tag) => !html.toLowerCase().includes(tag)
  );
  if (missingSemantic.length > 2) {
    warnings.push(`Missing semantic HTML tags: ${missingSemantic.join(', ')}`);
  }

  // Check for broken image patterns
  if (html.includes('src=""') || html.includes("src=''")) {
    errors.push('Contains empty image src attributes');
  }

  return {
    passed: errors.length === 0,
    errors,
    warnings,
  };
}

/**
 * Escape special regex characters
 */
function escapeRegex(str: string): string {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}
