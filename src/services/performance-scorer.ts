/**
 * Performance Scoring Service
 * Analyzes generated HTML for performance, SEO, and accessibility
 */

import type { PerformanceScore } from '../types';

/**
 * Calculate comprehensive performance score for generated HTML
 */
export function calculatePerformanceScore(html: string): PerformanceScore {
  const issues: string[] = [];
  const improvements: string[] = [];

  // Calculate individual scores
  const loadTimeScore = calculateLoadTimeScore(html, issues, improvements);
  const mobileScore = calculateMobileScore(html, issues, improvements);
  const accessibilityScore = calculateAccessibilityScore(html, issues, improvements);
  const seoScore = calculateSeoScore(html, issues, improvements);

  // Calculate overall score (weighted average)
  const overall = Math.round(
    (loadTimeScore * 0.25) +
    (mobileScore * 0.25) +
    (accessibilityScore * 0.25) +
    (seoScore * 0.25)
  );

  // Estimate load time based on content
  const loadTime = estimateLoadTime(html);

  return {
    overall,
    loadTime,
    mobileScore,
    accessibilityScore,
    seoScore,
    issues,
    improvements,
  };
}

/**
 * Calculate load time score based on HTML analysis
 */
function calculateLoadTimeScore(html: string, issues: string[], improvements: string[]): number {
  let score = 100;

  // Check HTML size
  const sizeKB = html.length / 1024;
  if (sizeKB > 500) {
    score -= 20;
    issues.push('HTML file is very large (>500KB)');
    improvements.push('Minify HTML and remove unused code');
  } else if (sizeKB > 200) {
    score -= 10;
    issues.push('HTML file is moderately large (>200KB)');
  }

  // Check for external resources
  const externalScripts = (html.match(/<script[^>]+src=/gi) || []).length;
  if (externalScripts > 10) {
    score -= 15;
    issues.push(`Too many external scripts (${externalScripts})`);
    improvements.push('Bundle JavaScript files');
  }

  const externalStylesheets = (html.match(/<link[^>]+stylesheet/gi) || []).length;
  if (externalStylesheets > 5) {
    score -= 10;
    issues.push(`Multiple external stylesheets (${externalStylesheets})`);
    improvements.push('Combine CSS files');
  }

  // Check for async/defer on scripts
  const blockingScripts = html.match(/<script[^>]+src=[^>]+>(?!.*?(?:async|defer))/gi) || [];
  if (blockingScripts.length > 2) {
    score -= 10;
    improvements.push('Add async/defer to script tags');
  }

  // Check for image optimization hints
  if (!html.includes('loading="lazy"') && html.includes('<img')) {
    score -= 5;
    improvements.push('Add lazy loading to images');
  }

  // Check for preconnect hints
  if (html.includes('fonts.googleapis.com') && !html.includes('preconnect')) {
    score -= 5;
    improvements.push('Add preconnect for Google Fonts');
  }

  // Bonus for using Tailwind CDN (minimal CSS)
  if (html.includes('cdn.tailwindcss.com')) {
    score += 5;
  }

  return Math.max(0, Math.min(100, score));
}

/**
 * Calculate mobile friendliness score
 */
function calculateMobileScore(html: string, issues: string[], improvements: string[]): number {
  let score = 100;

  // Check for viewport meta tag
  if (!html.includes('viewport')) {
    score -= 30;
    issues.push('Missing viewport meta tag');
    improvements.push('Add <meta name="viewport" content="width=device-width, initial-scale=1.0">');
  }

  // Check for responsive classes (Tailwind)
  const hasResponsiveClasses = /\b(sm:|md:|lg:|xl:)/.test(html);
  if (!hasResponsiveClasses) {
    score -= 20;
    issues.push('No responsive breakpoint classes found');
    improvements.push('Add responsive classes for different screen sizes');
  }

  // Check for mobile-friendly navigation
  if (!html.includes('mobile-menu') && !html.includes('hamburger') && !html.includes('nav-toggle')) {
    score -= 10;
    improvements.push('Add mobile navigation menu');
  }

  // Check for touch-friendly elements
  const smallButtons = html.match(/class="[^"]*(?:p-1|p-2|py-1|px-2)[^"]*"/gi) || [];
  if (smallButtons.length > 5) {
    score -= 5;
    improvements.push('Increase tap target sizes for mobile');
  }

  // Check for flexible images
  if (html.includes('<img') && !html.includes('max-w-full') && !html.includes('w-full')) {
    score -= 10;
    improvements.push('Make images responsive with max-w-full');
  }

  // Check for readable font sizes
  if (html.includes('text-xs') && !html.includes('sm:text-')) {
    score -= 5;
    improvements.push('Ensure text is readable on mobile (min 16px)');
  }

  return Math.max(0, Math.min(100, score));
}

/**
 * Calculate accessibility score (WCAG compliance)
 */
function calculateAccessibilityScore(html: string, issues: string[], improvements: string[]): number {
  let score = 100;

  // Check for alt attributes on images
  const images = html.match(/<img[^>]+>/gi) || [];
  const imagesWithoutAlt = images.filter(img => !img.includes('alt='));
  if (imagesWithoutAlt.length > 0) {
    score -= Math.min(20, imagesWithoutAlt.length * 5);
    issues.push(`${imagesWithoutAlt.length} images missing alt text`);
    improvements.push('Add descriptive alt text to all images');
  }

  // Check for proper heading hierarchy
  const headings = html.match(/<h[1-6][^>]*>/gi) || [];
  const hasH1 = headings.some(h => h.startsWith('<h1'));
  if (!hasH1) {
    score -= 10;
    issues.push('Missing H1 heading');
    improvements.push('Add a single H1 heading for page title');
  }

  // Check for skip link
  if (!html.includes('skip-to-content') && !html.includes('skip-link') && !html.includes('sr-only')) {
    score -= 5;
    improvements.push('Add skip-to-content link for keyboard users');
  }

  // Check for form labels
  const inputs = (html.match(/<input[^>]+>/gi) || []).length;
  const labels = (html.match(/<label[^>]+>/gi) || []).length;
  if (inputs > 0 && labels < inputs / 2) {
    score -= 10;
    issues.push('Form inputs may be missing labels');
    improvements.push('Associate labels with all form inputs');
  }

  // Check for ARIA attributes
  if (!html.includes('aria-') && !html.includes('role=')) {
    score -= 5;
    improvements.push('Add ARIA labels for interactive elements');
  }

  // Check for sufficient color contrast (basic check)
  if (html.includes('text-gray-300') || html.includes('text-gray-400')) {
    score -= 5;
    improvements.push('Ensure sufficient color contrast (4.5:1 ratio)');
  }

  // Check for focus states
  if (!html.includes('focus:') && !html.includes(':focus')) {
    score -= 5;
    improvements.push('Add visible focus states for keyboard navigation');
  }

  // Check for lang attribute
  if (!html.includes('lang="')) {
    score -= 5;
    issues.push('Missing lang attribute on html tag');
    improvements.push('Add lang="en" to <html> tag');
  }

  return Math.max(0, Math.min(100, score));
}

/**
 * Calculate SEO score
 */
function calculateSeoScore(html: string, issues: string[], improvements: string[]): number {
  let score = 100;

  // Check for title tag
  if (!html.includes('<title>') || html.includes('<title></title>')) {
    score -= 20;
    issues.push('Missing or empty title tag');
    improvements.push('Add descriptive page title');
  }

  // Check for meta description
  if (!html.includes('name="description"')) {
    score -= 15;
    issues.push('Missing meta description');
    improvements.push('Add meta description (150-160 characters)');
  }

  // Check for heading structure
  const h1Count = (html.match(/<h1[^>]*>/gi) || []).length;
  if (h1Count === 0) {
    score -= 10;
    issues.push('No H1 heading found');
  } else if (h1Count > 1) {
    score -= 5;
    issues.push('Multiple H1 headings found');
    improvements.push('Use only one H1 per page');
  }

  // Check for semantic HTML
  const hasSemanticTags = ['<main', '<article', '<section', '<nav', '<header', '<footer']
    .some(tag => html.includes(tag));
  if (!hasSemanticTags) {
    score -= 10;
    improvements.push('Use semantic HTML tags (main, article, section)');
  }

  // Check for canonical link
  if (!html.includes('rel="canonical"')) {
    score -= 5;
    improvements.push('Add canonical URL');
  }

  // Check for Open Graph tags
  if (!html.includes('og:title') && !html.includes('og:description')) {
    score -= 5;
    improvements.push('Add Open Graph meta tags for social sharing');
  }

  // Check for structured data
  if (!html.includes('application/ld+json') && !html.includes('schema.org')) {
    score -= 5;
    improvements.push('Add structured data (JSON-LD)');
  }

  // Check for internal links
  const internalLinks = (html.match(/<a[^>]+href=["'][^"'#][^"']*["']/gi) || []).length;
  if (internalLinks < 3) {
    score -= 5;
    improvements.push('Add more internal links');
  }

  // Check for image optimization
  const images = html.match(/<img[^>]+>/gi) || [];
  const imagesWithDimensions = images.filter(img =>
    img.includes('width=') || img.includes('height=') || img.includes('w-') || img.includes('h-')
  );
  if (images.length > 0 && imagesWithDimensions.length < images.length / 2) {
    score -= 5;
    improvements.push('Specify image dimensions to prevent layout shift');
  }

  return Math.max(0, Math.min(100, score));
}

/**
 * Estimate page load time based on content
 */
function estimateLoadTime(html: string): string {
  // Base load time in ms
  let loadTime = 500;

  // Add time for HTML size
  const sizeKB = html.length / 1024;
  loadTime += sizeKB * 2; // ~2ms per KB

  // Add time for external resources
  const externalResources = (html.match(/<(?:script|link|img)[^>]+(?:src|href)=/gi) || []).length;
  loadTime += externalResources * 50; // ~50ms per resource (parallel loading)

  // Add time for fonts
  if (html.includes('fonts.googleapis.com')) {
    loadTime += 200;
  }

  // Cap the estimate
  loadTime = Math.min(loadTime, 5000);

  // Format the output
  if (loadTime < 1000) {
    return `~${loadTime}ms`;
  } else {
    return `~${(loadTime / 1000).toFixed(1)}s`;
  }
}

/**
 * Get score color class based on value
 */
export function getScoreColor(score: number): string {
  if (score >= 90) return 'text-green-600';
  if (score >= 70) return 'text-yellow-600';
  if (score >= 50) return 'text-orange-600';
  return 'text-red-600';
}

/**
 * Get score label
 */
export function getScoreLabel(score: number): string {
  if (score >= 90) return 'Excellent';
  if (score >= 70) return 'Good';
  if (score >= 50) return 'Needs Work';
  return 'Poor';
}
