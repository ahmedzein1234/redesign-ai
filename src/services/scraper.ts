import { withRetry } from '../utils/retry';
import { ScrapeError } from '../utils/errors';

interface PageContent {
  url: string;
  title: string;
  text: string;
  html: string;
}

interface BrandAssets {
  logos: string[];           // Array of logo URLs found
  favicon: string | null;    // Favicon URL
  colors: string[];          // Extracted brand colors (hex)
  fonts: string[];           // Font families used
  socialLinks: Record<string, string>; // Social media URLs
  images: ImageAsset[];      // All images found on the site
}

interface ImageAsset {
  url: string;
  type: 'logo' | 'hero' | 'product' | 'team' | 'general';
  alt?: string;
}

interface NavigationItem {
  label: string;
  url: string;
  children?: NavigationItem[];
}

interface SiteStructure {
  navigation: NavigationItem[];      // Main navigation links
  pageTypes: Record<string, string>; // url -> page type (home, about, services, contact, etc.)
  sitemap: string[];                 // All discovered page URLs
}

interface ScrapeResult {
  html: string;
  text: string;
  title: string;
  pages: PageContent[];
  allContent: string;
  branding: BrandAssets;     // Extracted brand assets
  siteStructure: SiteStructure; // Navigation and site structure
}

/**
 * Scrape website including internal links
 */
export async function scrapeWebsite(url: string): Promise<ScrapeResult> {
  const baseUrl = new URL(url);
  const visited = new Set<string>();
  const pages: PageContent[] = [];
  const maxPages = 10; // Limit to prevent excessive crawling

  // Normalize URL for comparison
  const normalizeUrl = (href: string): string | null => {
    try {
      const parsed = new URL(href, baseUrl.origin);
      // Only same domain
      if (parsed.hostname !== baseUrl.hostname) return null;
      // Remove hash and trailing slash
      parsed.hash = '';
      let path = parsed.pathname;
      if (path !== '/' && path.endsWith('/')) {
        path = path.slice(0, -1);
      }
      parsed.pathname = path;
      return parsed.href;
    } catch {
      return null;
    }
  };

  // Fetch a single page
  const fetchPage = async (pageUrl: string): Promise<PageContent | null> => {
    if (visited.has(pageUrl) || visited.size >= maxPages) return null;
    visited.add(pageUrl);

    try {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 15000);

      const response = await fetch(pageUrl, {
        signal: controller.signal,
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/120.0.0.0',
          'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
          'Accept-Language': 'en-US,en;q=0.9',
        },
      });

      clearTimeout(timeout);

      if (!response.ok) return null;

      const contentType = response.headers.get('content-type') || '';
      if (!contentType.includes('text/html')) return null;

      const html = await response.text();
      const text = extractTextContent(html);
      const title = extractTitle(html);

      return { url: pageUrl, title, text, html };
    } catch {
      return null;
    }
  };

  // Extract internal links from HTML
  const extractLinks = (html: string): string[] => {
    const links: string[] = [];
    const linkRegex = /<a[^>]+href=["']([^"']+)["'][^>]*>/gi;
    let match;

    while ((match = linkRegex.exec(html)) !== null) {
      const href = match[1];
      // Skip anchors, javascript, mailto, tel
      if (href.startsWith('#') ||
          href.startsWith('javascript:') ||
          href.startsWith('mailto:') ||
          href.startsWith('tel:')) {
        continue;
      }

      const normalized = normalizeUrl(href);
      if (normalized && !visited.has(normalized)) {
        links.push(normalized);
      }
    }

    return [...new Set(links)]; // Remove duplicates
  };

  // Start with main page
  const mainPage = await withRetry(
    () => fetchPage(url).then(p => {
      if (!p) throw new ScrapeError('Failed to fetch main page');
      return p;
    }),
    { maxAttempts: 2, initialDelay: 1000 }
  );

  pages.push(mainPage);

  // Extract and crawl internal links
  const internalLinks = extractLinks(mainPage.html);

  // Prioritize important pages
  const priorityPages = internalLinks.filter(link => {
    const path = new URL(link).pathname.toLowerCase();
    return path.includes('about') ||
           path.includes('service') ||
           path.includes('product') ||
           path.includes('contact') ||
           path.includes('team') ||
           path.includes('portfolio') ||
           path.includes('pricing') ||
           path.includes('feature');
  });

  const otherPages = internalLinks.filter(link => !priorityPages.includes(link));
  const orderedLinks = [...priorityPages, ...otherPages].slice(0, maxPages - 1);

  // Crawl internal pages in parallel (batch of 3)
  for (let i = 0; i < orderedLinks.length; i += 3) {
    const batch = orderedLinks.slice(i, i + 3);
    const results = await Promise.all(batch.map(link => fetchPage(link)));

    for (const page of results) {
      if (page) {
        pages.push(page);
      }
    }

    // Stop if we have enough content
    if (pages.length >= maxPages) break;
  }

  // Combine all content
  const allContent = pages.map(p => {
    return `
=== PAGE: ${p.title || p.url} ===
URL: ${p.url}

${p.text}
`;
  }).join('\n\n');

  // Extract branding assets from main page
  const branding = extractBrandAssets(mainPage.html, baseUrl.origin);

  // Extract site structure
  const siteStructure = extractSiteStructure(mainPage.html, baseUrl.origin, pages);

  console.log(`Scraped ${pages.length} pages from ${baseUrl.hostname}`);
  console.log(`Found ${branding.logos.length} logos, ${branding.colors.length} colors`);
  console.log(`Navigation items: ${siteStructure.navigation.length}`);

  return {
    html: mainPage.html,
    text: mainPage.text,
    title: mainPage.title,
    pages,
    allContent,
    branding,
    siteStructure,
  };
}

/**
 * Extract visible text content from HTML
 */
function extractTextContent(html: string): string {
  // Remove scripts, styles, and other non-content
  let text = html
    .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '')
    .replace(/<style\b[^<]*(?:(?!<\/style>)<[^<]*)*<\/style>/gi, '')
    .replace(/<noscript\b[^<]*(?:(?!<\/noscript>)<[^<]*)*<\/noscript>/gi, '')
    .replace(/<nav\b[^<]*(?:(?!<\/nav>)<[^<]*)*<\/nav>/gi, ' [NAV] ')
    .replace(/<header\b[^<]*(?:(?!<\/header>)<[^<]*)*<\/header>/gi, ' [HEADER] ')
    .replace(/<footer\b[^<]*(?:(?!<\/footer>)<[^<]*)*<\/footer>/gi, ' [FOOTER] ');

  // Extract meaningful content with structure hints
  text = text
    .replace(/<h1[^>]*>(.*?)<\/h1>/gi, '\n# $1\n')
    .replace(/<h2[^>]*>(.*?)<\/h2>/gi, '\n## $1\n')
    .replace(/<h3[^>]*>(.*?)<\/h3>/gi, '\n### $1\n')
    .replace(/<li[^>]*>(.*?)<\/li>/gi, '• $1\n')
    .replace(/<p[^>]*>(.*?)<\/p>/gi, '$1\n\n')
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<[^>]+>/g, ' ');

  // Decode HTML entities
  text = decodeHtmlEntities(text);

  // Clean up whitespace
  text = text
    .replace(/\s+/g, ' ')
    .replace(/\n\s*\n\s*\n/g, '\n\n')
    .trim();

  return text;
}

/**
 * Extract title from HTML
 */
function extractTitle(html: string): string {
  const match = html.match(/<title[^>]*>([^<]*)<\/title>/i);
  return match ? decodeHtmlEntities(match[1].trim()) : '';
}

/**
 * Decode common HTML entities
 */
function decodeHtmlEntities(text: string): string {
  const entities: Record<string, string> = {
    '&amp;': '&',
    '&lt;': '<',
    '&gt;': '>',
    '&quot;': '"',
    '&#39;': "'",
    '&apos;': "'",
    '&nbsp;': ' ',
    '&copy;': '©',
    '&reg;': '®',
    '&trade;': '™',
    '&mdash;': '—',
    '&ndash;': '–',
    '&hellip;': '…',
    '&bull;': '•',
    '&rsquo;': "'",
    '&lsquo;': "'",
    '&rdquo;': '"',
    '&ldquo;': '"',
  };

  let result = text;
  for (const [entity, char] of Object.entries(entities)) {
    result = result.replace(new RegExp(entity, 'gi'), char);
  }

  // Handle numeric entities
  result = result.replace(/&#(\d+);/g, (_, num) =>
    String.fromCharCode(parseInt(num, 10))
  );
  result = result.replace(/&#x([0-9a-f]+);/gi, (_, hex) =>
    String.fromCharCode(parseInt(hex, 16))
  );

  return result;
}

/**
 * Extract brand assets from HTML
 */
function extractBrandAssets(html: string, baseOrigin: string): BrandAssets {
  return {
    logos: extractLogos(html, baseOrigin),
    favicon: extractFavicon(html, baseOrigin),
    colors: extractColors(html),
    fonts: extractFonts(html),
    socialLinks: extractSocialLinks(html),
    images: extractAllImages(html, baseOrigin),
  };
}

/**
 * Extract logo URLs from HTML
 */
function extractLogos(html: string, baseOrigin: string): string[] {
  const logos: string[] = [];

  // Match img tags with logo-related attributes
  const imgRegex = /<img[^>]+>/gi;
  let match;

  while ((match = imgRegex.exec(html)) !== null) {
    const imgTag = match[0].toLowerCase();
    const srcMatch = match[0].match(/src=["']([^"']+)["']/i);

    if (!srcMatch) continue;

    const src = srcMatch[1];

    // Check if this looks like a logo
    const isLogo =
      imgTag.includes('logo') ||
      src.toLowerCase().includes('logo') ||
      imgTag.includes('brand') ||
      imgTag.includes('site-logo') ||
      imgTag.includes('header-logo') ||
      imgTag.includes('navbar-brand');

    if (isLogo) {
      const fullUrl = resolveUrl(src, baseOrigin);
      if (fullUrl && !logos.includes(fullUrl)) {
        logos.push(fullUrl);
      }
    }
  }

  // Also check for SVG logos in the header
  const svgLogoRegex = /<(?:a|div)[^>]*(?:logo|brand)[^>]*>[\s\S]*?<svg[^>]*>[\s\S]*?<\/svg>/gi;
  // SVG logos are inline, we'll note that one exists
  if (svgLogoRegex.test(html)) {
    logos.push('SVG_INLINE_LOGO');
  }

  return logos;
}

/**
 * Extract favicon URL
 */
function extractFavicon(html: string, baseOrigin: string): string | null {
  // Check for link tags with rel="icon" or rel="shortcut icon"
  const faviconRegex = /<link[^>]+rel=["'](?:shortcut\s+)?icon["'][^>]*>/gi;
  const match = faviconRegex.exec(html);

  if (match) {
    const hrefMatch = match[0].match(/href=["']([^"']+)["']/i);
    if (hrefMatch) {
      return resolveUrl(hrefMatch[1], baseOrigin);
    }
  }

  // Also check for apple-touch-icon
  const appleIconRegex = /<link[^>]+rel=["']apple-touch-icon["'][^>]*>/gi;
  const appleMatch = appleIconRegex.exec(html);

  if (appleMatch) {
    const hrefMatch = appleMatch[0].match(/href=["']([^"']+)["']/i);
    if (hrefMatch) {
      return resolveUrl(hrefMatch[1], baseOrigin);
    }
  }

  // Default favicon location
  return `${baseOrigin}/favicon.ico`;
}

/**
 * Extract brand colors from CSS
 */
function extractColors(html: string): string[] {
  const colors = new Set<string>();

  // Extract colors from inline styles and style tags
  const colorPatterns = [
    // Hex colors (3 and 6 digit)
    /#([0-9A-Fa-f]{6}|[0-9A-Fa-f]{3})\b/g,
    // RGB/RGBA colors
    /rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)(?:\s*,\s*[\d.]+)?\s*\)/gi,
  ];

  // Get style content
  const styleRegex = /<style[^>]*>([\s\S]*?)<\/style>/gi;
  let styleMatch;
  let allStyles = '';

  while ((styleMatch = styleRegex.exec(html)) !== null) {
    allStyles += styleMatch[1] + ' ';
  }

  // Also get inline styles
  const inlineStyleRegex = /style=["']([^"']+)["']/gi;
  let inlineMatch;

  while ((inlineMatch = inlineStyleRegex.exec(html)) !== null) {
    allStyles += inlineMatch[1] + ' ';
  }

  // Extract CSS variables that might be brand colors
  const cssVarRegex = /--(?:primary|secondary|accent|brand|main|theme)[^:]*:\s*([^;]+)/gi;
  let varMatch;

  while ((varMatch = cssVarRegex.exec(allStyles)) !== null) {
    const value = varMatch[1].trim();
    if (value.startsWith('#') || value.startsWith('rgb')) {
      colors.add(normalizeColor(value));
    }
  }

  // Extract hex colors from styles
  for (const pattern of colorPatterns) {
    let match;
    while ((match = pattern.exec(allStyles)) !== null) {
      const color = normalizeColor(match[0]);
      // Skip common non-brand colors (white, black, grays)
      if (!isCommonColor(color)) {
        colors.add(color);
      }
    }
  }

  // Prioritize colors - return top 5 most likely brand colors
  return Array.from(colors).slice(0, 5);
}

/**
 * Normalize color to uppercase hex
 */
function normalizeColor(color: string): string {
  color = color.trim().toLowerCase();

  // Convert 3-digit hex to 6-digit
  if (/^#[0-9a-f]{3}$/i.test(color)) {
    return '#' + color[1] + color[1] + color[2] + color[2] + color[3] + color[3];
  }

  // Convert RGB to hex
  const rgbMatch = color.match(/rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)/i);
  if (rgbMatch) {
    const r = parseInt(rgbMatch[1]).toString(16).padStart(2, '0');
    const g = parseInt(rgbMatch[2]).toString(16).padStart(2, '0');
    const b = parseInt(rgbMatch[3]).toString(16).padStart(2, '0');
    return `#${r}${g}${b}`;
  }

  return color.toUpperCase();
}

/**
 * Check if color is a common non-brand color
 */
function isCommonColor(hex: string): boolean {
  const common = [
    '#FFFFFF', '#000000', '#FFF', '#000',
    '#F5F5F5', '#EEEEEE', '#E0E0E0', '#CCCCCC', '#999999', '#666666', '#333333',
    '#FAFAFA', '#F0F0F0', '#DDDDDD', '#AAAAAA', '#888888', '#555555', '#222222',
  ];
  return common.includes(hex.toUpperCase());
}

/**
 * Extract font families from CSS
 */
function extractFonts(html: string): string[] {
  const fonts = new Set<string>();

  // Extract from Google Fonts links
  const googleFontsRegex = /fonts\.googleapis\.com\/css2?\?family=([^"'&]+)/gi;
  let match;

  while ((match = googleFontsRegex.exec(html)) !== null) {
    const fontParam = decodeURIComponent(match[1]);
    // Parse font names (format: "Font+Name:wght@400;700")
    const fontNames = fontParam.split('&family=').map(f => {
      return f.split(':')[0].replace(/\+/g, ' ');
    });
    fontNames.forEach(f => fonts.add(f));
  }

  // Extract from font-family CSS declarations
  const fontFamilyRegex = /font-family:\s*["']?([^"';},]+)/gi;

  while ((match = fontFamilyRegex.exec(html)) !== null) {
    const fontList = match[1].split(',').map(f => f.trim().replace(/["']/g, ''));
    // Take the first (primary) font
    if (fontList[0] && !isSystemFont(fontList[0])) {
      fonts.add(fontList[0]);
    }
  }

  return Array.from(fonts).slice(0, 3);
}

/**
 * Check if font is a system/generic font
 */
function isSystemFont(font: string): boolean {
  const systemFonts = [
    'arial', 'helvetica', 'times', 'times new roman', 'courier', 'courier new',
    'verdana', 'georgia', 'palatino', 'garamond', 'bookman', 'tahoma', 'trebuchet ms',
    'sans-serif', 'serif', 'monospace', 'cursive', 'fantasy', 'system-ui',
    '-apple-system', 'blinkmacsystemfont', 'segoe ui', 'roboto', 'ubuntu',
  ];
  return systemFonts.includes(font.toLowerCase());
}

/**
 * Extract social media links
 */
function extractSocialLinks(html: string): Record<string, string> {
  const socialLinks: Record<string, string> = {};

  const platforms: Record<string, RegExp> = {
    facebook: /https?:\/\/(?:www\.)?facebook\.com\/[^"'\s]+/gi,
    twitter: /https?:\/\/(?:www\.)?(?:twitter|x)\.com\/[^"'\s]+/gi,
    instagram: /https?:\/\/(?:www\.)?instagram\.com\/[^"'\s]+/gi,
    linkedin: /https?:\/\/(?:www\.)?linkedin\.com\/[^"'\s]+/gi,
    youtube: /https?:\/\/(?:www\.)?youtube\.com\/[^"'\s]+/gi,
    tiktok: /https?:\/\/(?:www\.)?tiktok\.com\/[^"'\s]+/gi,
  };

  for (const [platform, regex] of Object.entries(platforms)) {
    const match = regex.exec(html);
    if (match) {
      socialLinks[platform] = match[0].replace(/["'].*$/, '');
    }
  }

  return socialLinks;
}

/**
 * Extract all images from HTML for potential upscaling
 */
function extractAllImages(html: string, baseOrigin: string): ImageAsset[] {
  const images: ImageAsset[] = [];
  const seenUrls = new Set<string>();

  // Extract all img tags
  const imgRegex = /<img[^>]+>/gi;
  let match;

  while ((match = imgRegex.exec(html)) !== null) {
    const imgTag = match[0];
    const srcMatch = imgTag.match(/src=["']([^"']+)["']/i);
    const altMatch = imgTag.match(/alt=["']([^"']+)["']/i);

    if (!srcMatch) continue;

    const src = srcMatch[1];

    // Skip data URLs, SVGs, and tiny icons
    if (src.startsWith('data:') || src.endsWith('.svg') || src.includes('favicon')) {
      continue;
    }

    const fullUrl = resolveUrl(src, baseOrigin);
    if (!fullUrl || seenUrls.has(fullUrl)) continue;
    seenUrls.add(fullUrl);

    // Determine image type based on context
    const tagLower = imgTag.toLowerCase();
    const srcLower = src.toLowerCase();
    const altText = altMatch ? altMatch[1] : '';
    const altLower = altText.toLowerCase();

    let type: ImageAsset['type'] = 'general';

    if (tagLower.includes('logo') || srcLower.includes('logo') || altLower.includes('logo')) {
      type = 'logo';
    } else if (tagLower.includes('hero') || srcLower.includes('hero') || srcLower.includes('banner') || srcLower.includes('slider')) {
      type = 'hero';
    } else if (tagLower.includes('product') || srcLower.includes('product') || altLower.includes('product')) {
      type = 'product';
    } else if (tagLower.includes('team') || srcLower.includes('team') || altLower.includes('team') || altLower.includes('staff')) {
      type = 'team';
    }

    images.push({
      url: fullUrl,
      type,
      alt: altText || undefined,
    });
  }

  // Also extract background images
  const bgRegex = /background(?:-image)?:\s*url\(["']?([^"')]+)["']?\)/gi;

  while ((match = bgRegex.exec(html)) !== null) {
    const bgUrl = match[1];

    if (bgUrl.startsWith('data:') || bgUrl.endsWith('.svg')) {
      continue;
    }

    const fullUrl = resolveUrl(bgUrl, baseOrigin);
    if (!fullUrl || seenUrls.has(fullUrl)) continue;
    seenUrls.add(fullUrl);

    images.push({
      url: fullUrl,
      type: 'hero', // Background images are usually hero/banner type
    });
  }

  // Sort by priority: logos first, then heroes, products, team, general
  const priority: Record<ImageAsset['type'], number> = {
    logo: 0,
    hero: 1,
    product: 2,
    team: 3,
    general: 4,
  };

  return images.sort((a, b) => priority[a.type] - priority[b.type]);
}

/**
 * Extract site structure from HTML
 */
function extractSiteStructure(html: string, baseOrigin: string, pages: PageContent[]): SiteStructure {
  const navigation = extractNavigation(html, baseOrigin);
  const pageTypes = categorizePages(pages);
  const sitemap = pages.map(p => p.url);

  return { navigation, pageTypes, sitemap };
}

/**
 * Extract main navigation from HTML
 */
function extractNavigation(html: string, baseOrigin: string): NavigationItem[] {
  const navItems: NavigationItem[] = [];

  // Find nav elements or header navigation
  const navRegex = /<nav[^>]*>([\s\S]*?)<\/nav>/gi;
  const headerRegex = /<header[^>]*>([\s\S]*?)<\/header>/gi;

  let navContent = '';
  let match;

  // Try to find nav content
  while ((match = navRegex.exec(html)) !== null) {
    navContent += match[1];
  }

  // If no nav found, try header
  if (!navContent) {
    while ((match = headerRegex.exec(html)) !== null) {
      navContent += match[1];
    }
  }

  // Extract links from navigation
  const linkRegex = /<a[^>]+href=["']([^"']+)["'][^>]*>([^<]*(?:<[^>]+>[^<]*)*)<\/a>/gi;

  while ((match = linkRegex.exec(navContent)) !== null) {
    const href = match[1];
    const labelHtml = match[2];

    // Skip non-navigation links
    if (href.startsWith('#') ||
        href.startsWith('javascript:') ||
        href.startsWith('mailto:') ||
        href.startsWith('tel:')) {
      continue;
    }

    // Clean label text
    const label = labelHtml.replace(/<[^>]+>/g, '').trim();
    if (!label) continue;

    // Resolve URL
    let fullUrl = href;
    try {
      const parsed = new URL(href, baseOrigin);
      if (parsed.hostname === new URL(baseOrigin).hostname) {
        fullUrl = parsed.href;
      } else {
        continue; // Skip external links
      }
    } catch {
      continue;
    }

    // Skip duplicates
    if (!navItems.find(item => item.url === fullUrl)) {
      navItems.push({ label, url: fullUrl });
    }
  }

  return navItems;
}

/**
 * Categorize pages by type based on URL and content
 */
function categorizePages(pages: PageContent[]): Record<string, string> {
  const pageTypes: Record<string, string> = {};

  for (const page of pages) {
    const path = new URL(page.url).pathname.toLowerCase();
    const title = page.title.toLowerCase();
    const text = page.text.toLowerCase().slice(0, 1000); // First 1000 chars

    let type = 'page'; // Default

    // Home page
    if (path === '/' || path === '/index.html' || path === '/home') {
      type = 'home';
    }
    // About page
    else if (path.includes('about') || path.includes('who-we-are') || path.includes('our-story')) {
      type = 'about';
    }
    // Services/Products
    else if (path.includes('service') || path.includes('what-we-do') || path.includes('solutions')) {
      type = 'services';
    }
    else if (path.includes('product') || path.includes('shop') || path.includes('store')) {
      type = 'products';
    }
    // Contact
    else if (path.includes('contact') || path.includes('get-in-touch') || path.includes('reach-us')) {
      type = 'contact';
    }
    // Team
    else if (path.includes('team') || path.includes('staff') || path.includes('people') || path.includes('our-team')) {
      type = 'team';
    }
    // Portfolio/Work
    else if (path.includes('portfolio') || path.includes('work') || path.includes('projects') || path.includes('case')) {
      type = 'portfolio';
    }
    // Blog
    else if (path.includes('blog') || path.includes('news') || path.includes('article')) {
      type = 'blog';
    }
    // Pricing
    else if (path.includes('pricing') || path.includes('plans') || path.includes('packages')) {
      type = 'pricing';
    }
    // FAQ
    else if (path.includes('faq') || path.includes('help') || path.includes('support')) {
      type = 'faq';
    }
    // Testimonials/Reviews
    else if (path.includes('testimonial') || path.includes('review') || path.includes('client')) {
      type = 'testimonials';
    }
    // Check content for additional clues
    else if (text.includes('frequently asked') || text.includes('common questions')) {
      type = 'faq';
    }
    else if (text.includes('our team') || text.includes('meet the team')) {
      type = 'team';
    }

    pageTypes[page.url] = type;
  }

  return pageTypes;
}

/**
 * Resolve relative URL to absolute
 */
function resolveUrl(url: string, baseOrigin: string): string | null {
  try {
    if (url.startsWith('data:') || url.startsWith('blob:')) {
      return null;
    }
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
