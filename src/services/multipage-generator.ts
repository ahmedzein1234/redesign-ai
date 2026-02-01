/**
 * Multi-Page Website Generator Service
 * Generates complete multi-page websites with consistent design
 */

import type { AnalysisResult } from '../types';

const OPENROUTER_API_URL = 'https://openrouter.ai/api/v1/chat/completions';
const GENERATION_MODEL = 'google/gemini-2.0-flash-001';

interface PageContent {
  url: string;
  title: string;
  text: string;
  html: string;
}

interface NavigationItem {
  label: string;
  url: string;
}

interface GeneratedPage {
  type: string;
  filename: string;
  title: string;
  html: string;
}

interface MultiPageResult {
  pages: GeneratedPage[];
  navigation: NavigationItem[];
  sharedAssets: {
    header: string;
    footer: string;
    styles: string;
  };
}

interface WhiteLabelOptions {
  enabled: boolean;
  companyName?: string;
  logoUrl?: string;
}

/**
 * Generate a complete multi-page website
 */
export async function generateMultiPageSite(
  apiKey: string,
  analysis: AnalysisResult,
  pages: PageContent[],
  pageTypes: Record<string, string>,
  navigation: NavigationItem[],
  images?: Array<{ url: string; type: string; alt?: string; upscaledUrl?: string }>,
  whiteLabel?: WhiteLabelOptions
): Promise<MultiPageResult> {
  const generatedPages: GeneratedPage[] = [];

  // Generate shared components first
  const sharedAssets = await generateSharedComponents(apiKey, analysis, navigation, whiteLabel);

  // Group pages by type and generate each
  const pagesByType = groupPagesByType(pages, pageTypes);

  // Always generate home page first
  const homePage = await generatePageByType(
    apiKey,
    'home',
    analysis,
    pages.find(p => pageTypes[p.url] === 'home') || pages[0],
    sharedAssets,
    images
  );
  generatedPages.push(homePage);

  // Generate other pages
  const pageOrder = ['about', 'services', 'products', 'portfolio', 'team', 'pricing', 'testimonials', 'faq', 'contact', 'blog'];

  for (const pageType of pageOrder) {
    const pagesOfType = pagesByType[pageType];
    if (pagesOfType && pagesOfType.length > 0) {
      const page = await generatePageByType(
        apiKey,
        pageType,
        analysis,
        pagesOfType[0],
        sharedAssets,
        images
      );
      generatedPages.push(page);
    }
  }

  // Generate navigation with correct links
  const updatedNavigation = generatedPages.map(page => ({
    label: page.title,
    url: page.filename,
  }));

  return {
    pages: generatedPages,
    navigation: updatedNavigation,
    sharedAssets,
  };
}

/**
 * Group pages by their type
 */
function groupPagesByType(pages: PageContent[], pageTypes: Record<string, string>): Record<string, PageContent[]> {
  const grouped: Record<string, PageContent[]> = {};

  for (const page of pages) {
    const type = pageTypes[page.url] || 'page';
    if (!grouped[type]) {
      grouped[type] = [];
    }
    grouped[type].push(page);
  }

  return grouped;
}

/**
 * Generate shared header, footer, and styles
 */
async function generateSharedComponents(
  apiKey: string,
  analysis: AnalysisResult,
  navigation: NavigationItem[],
  whiteLabel?: WhiteLabelOptions
): Promise<{ header: string; footer: string; styles: string }> {
  const navLinks = navigation.slice(0, 6).map(n =>
    `<a href="${n.url.replace(/^https?:\/\/[^/]+/, '').replace(/\/$/, '') || '/'}" class="nav-link hover:text-primary transition">${n.label}</a>`
  ).join('\n              ');

  const logoHtml = analysis.branding?.logoUrl && analysis.branding.logoUrl !== 'SVG_INLINE_LOGO'
    ? `<img src="${analysis.branding.logoUrl}" alt="${analysis.business.name}" class="h-10 w-auto">`
    : `<span class="text-2xl font-bold bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">${analysis.business.name}</span>`;

  const socialLinksHtml = analysis.branding?.socialLinks
    ? Object.entries(analysis.branding.socialLinks).map(([platform, url]) =>
        `<a href="${url}" target="_blank" class="hover:text-primary transition">
          <span class="sr-only">${platform}</span>
          <svg class="w-6 h-6" fill="currentColor" viewBox="0 0 24 24"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2z"/></svg>
        </a>`
      ).join('\n              ')
    : '';

  const header = `
  <!-- Shared Header -->
  <header class="sticky top-0 z-50 bg-white/90 backdrop-blur-md border-b border-gray-100">
    <nav class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div class="flex items-center justify-between h-16">
        <a href="index.html" class="flex-shrink-0">
          ${logoHtml}
        </a>
        <div class="hidden md:flex items-center space-x-8">
          ${navLinks}
        </div>
        <div class="flex items-center space-x-4">
          <a href="contact.html" class="hidden sm:inline-flex px-4 py-2 bg-primary text-white rounded-full hover:bg-primary/90 transition font-medium">
            Contact Us
          </a>
          <button id="mobile-menu-btn" class="md:hidden p-2">
            <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6h16M4 12h16M4 18h16"/>
            </svg>
          </button>
        </div>
      </div>
    </nav>
    <!-- Mobile Menu -->
    <div id="mobile-menu" class="hidden md:hidden bg-white border-t">
      <div class="px-4 py-4 space-y-3">
        ${navigation.slice(0, 6).map(n =>
          `<a href="${n.url.replace(/^https?:\/\/[^/]+/, '').replace(/\/$/, '') || '/'}" class="block py-2 text-gray-700 hover:text-primary">${n.label}</a>`
        ).join('\n        ')}
      </div>
    </div>
  </header>`;

  const footer = `
  <!-- Shared Footer -->
  <footer class="bg-gray-900 text-white">
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
      <div class="grid grid-cols-1 md:grid-cols-4 gap-12">
        <div class="col-span-1 md:col-span-2">
          <div class="mb-4">
            ${logoHtml.replace('text-transparent', 'text-white')}
          </div>
          <p class="text-gray-400 max-w-md">${analysis.business.description || analysis.business.tagline || ''}</p>
          <div class="flex space-x-4 mt-6">
            ${socialLinksHtml || `
              <a href="#" class="text-gray-400 hover:text-white transition"><svg class="w-6 h-6" fill="currentColor" viewBox="0 0 24 24"><path d="M24 4.557c-.883.392-1.832.656-2.828.775 1.017-.609 1.798-1.574 2.165-2.724-.951.564-2.005.974-3.127 1.195-.897-.957-2.178-1.555-3.594-1.555-3.179 0-5.515 2.966-4.797 6.045-4.091-.205-7.719-2.165-10.148-5.144-1.29 2.213-.669 5.108 1.523 6.574-.806-.026-1.566-.247-2.229-.616-.054 2.281 1.581 4.415 3.949 4.89-.693.188-1.452.232-2.224.084.626 1.956 2.444 3.379 4.6 3.419-2.07 1.623-4.678 2.348-7.29 2.04 2.179 1.397 4.768 2.212 7.548 2.212 9.142 0 14.307-7.721 13.995-14.646.962-.695 1.797-1.562 2.457-2.549z"/></svg></a>
              <a href="#" class="text-gray-400 hover:text-white transition"><svg class="w-6 h-6" fill="currentColor" viewBox="0 0 24 24"><path d="M22.675 0h-21.35c-.732 0-1.325.593-1.325 1.325v21.351c0 .731.593 1.324 1.325 1.324h11.495v-9.294h-3.128v-3.622h3.128v-2.671c0-3.1 1.893-4.788 4.659-4.788 1.325 0 2.463.099 2.795.143v3.24l-1.918.001c-1.504 0-1.795.715-1.795 1.763v2.313h3.587l-.467 3.622h-3.12v9.293h6.116c.73 0 1.323-.593 1.323-1.325v-21.35c0-.732-.593-1.325-1.325-1.325z"/></svg></a>
              <a href="#" class="text-gray-400 hover:text-white transition"><svg class="w-6 h-6" fill="currentColor" viewBox="0 0 24 24"><path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073z"/></svg></a>
            `}
          </div>
        </div>
        <div>
          <h4 class="font-semibold text-lg mb-4">Quick Links</h4>
          <ul class="space-y-2">
            ${navigation.slice(0, 5).map(n =>
              `<li><a href="${n.url.replace(/^https?:\/\/[^/]+/, '').replace(/\/$/, '') || '/'}" class="text-gray-400 hover:text-white transition">${n.label}</a></li>`
            ).join('\n            ')}
          </ul>
        </div>
        <div>
          <h4 class="font-semibold text-lg mb-4">Contact</h4>
          <ul class="space-y-2 text-gray-400">
            ${analysis.contact.phone ? `<li>${analysis.contact.phone}</li>` : ''}
            ${analysis.contact.email ? `<li>${analysis.contact.email}</li>` : ''}
            ${analysis.contact.address ? `<li>${analysis.contact.address}</li>` : ''}
          </ul>
        </div>
      </div>
      <div class="border-t border-gray-800 mt-12 pt-8 text-center text-gray-500">
        <p>&copy; ${new Date().getFullYear()} ${analysis.business.name}. All rights reserved.</p>
      </div>
    </div>
  </footer>`;

  const styles = `
  <style>
    :root {
      --primary: ${analysis.redesignBrief.primaryColor};
      --secondary: ${analysis.redesignBrief.secondaryColor};
      --accent: ${analysis.redesignBrief.accentColor};
    }
    html { scroll-behavior: smooth; }
    .text-primary { color: var(--primary); }
    .bg-primary { background-color: var(--primary); }
    .hover\\:text-primary:hover { color: var(--primary); }
    .hover\\:bg-primary:hover { background-color: var(--primary); }
    .border-primary { border-color: var(--primary); }
    .from-primary { --tw-gradient-from: var(--primary); }
    .to-accent { --tw-gradient-to: var(--accent); }
    @keyframes fadeIn { from { opacity: 0; transform: translateY(20px); } to { opacity: 1; transform: translateY(0); } }
    .animate-fade-in { animation: fadeIn 0.6s ease-out forwards; }
    .nav-link { position: relative; }
    .nav-link::after { content: ''; position: absolute; bottom: -4px; left: 0; width: 0; height: 2px; background: var(--primary); transition: width 0.3s; }
    .nav-link:hover::after { width: 100%; }
  </style>`;

  return { header, footer, styles };
}

/**
 * Generate a single page by type
 */
async function generatePageByType(
  apiKey: string,
  pageType: string,
  analysis: AnalysisResult,
  originalPage: PageContent,
  sharedAssets: { header: string; footer: string; styles: string },
  images?: Array<{ url: string; type: string; alt?: string; upscaledUrl?: string }>
): Promise<GeneratedPage> {
  const filename = pageType === 'home' ? 'index.html' : `${pageType}.html`;
  const title = getPageTitle(pageType, analysis.business.name);

  const prompt = getPagePrompt(pageType, analysis, originalPage, images);

  const response = await fetch(OPENROUTER_API_URL, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
      'HTTP-Referer': 'https://redesign.ai',
      'X-Title': 'ReDesign.ai Multi-Page',
    },
    body: JSON.stringify({
      model: GENERATION_MODEL,
      messages: [
        {
          role: 'system',
          content: `You are a world-class web designer creating a ${pageType} page. Output ONLY the <main> content section HTML with Tailwind classes. Do NOT include DOCTYPE, html, head, body, header, or footer - just the main content.`,
        },
        { role: 'user', content: prompt },
      ],
      max_tokens: 8000,
      temperature: 0.7,
    }),
  });

  if (!response.ok) {
    throw new Error(`API error: ${response.status}`);
  }

  const data = await response.json() as { choices: Array<{ message: { content: string } }> };
  let mainContent = data.choices[0]?.message?.content || '';

  // Clean up the response
  mainContent = mainContent
    .replace(/```html/gi, '')
    .replace(/```/g, '')
    .trim();

  // Wrap in main tag if not present
  if (!mainContent.includes('<main')) {
    mainContent = `<main class="min-h-screen">\n${mainContent}\n</main>`;
  }

  // Build complete HTML page
  const html = buildCompletePage(title, mainContent, sharedAssets, analysis);

  return { type: pageType, filename, title, html };
}

/**
 * Get page title based on type
 */
function getPageTitle(pageType: string, businessName: string): string {
  const titles: Record<string, string> = {
    home: businessName,
    about: `About Us - ${businessName}`,
    services: `Our Services - ${businessName}`,
    products: `Products - ${businessName}`,
    portfolio: `Portfolio - ${businessName}`,
    team: `Our Team - ${businessName}`,
    pricing: `Pricing - ${businessName}`,
    testimonials: `Testimonials - ${businessName}`,
    faq: `FAQ - ${businessName}`,
    contact: `Contact Us - ${businessName}`,
    blog: `Blog - ${businessName}`,
  };
  return titles[pageType] || `${pageType.charAt(0).toUpperCase() + pageType.slice(1)} - ${businessName}`;
}

/**
 * Get generation prompt for specific page type
 */
function getPagePrompt(
  pageType: string,
  analysis: AnalysisResult,
  originalPage: PageContent,
  images?: Array<{ url: string; type: string; alt?: string; upscaledUrl?: string }>
): string {
  const imageList = images?.map(img => `- ${img.type}: ${img.upscaledUrl || img.url}`).join('\n') || 'Use Unsplash images';

  const baseContext = `
Business: ${analysis.business.name}
Type: ${analysis.business.type}
Tagline: ${analysis.business.tagline || ''}
Services: ${analysis.services.join(', ')}

Original Page Content:
${originalPage.text.slice(0, 3000)}

Available Images:
${imageList}

Design Style: ${(analysis as any).stylePreset || 'modern'}
Primary Color: ${analysis.redesignBrief.primaryColor}
`;

  const prompts: Record<string, string> = {
    home: `Create a stunning HOME page with:
${baseContext}

Include these sections:
1. Hero section with headline, subheadline, and CTAs (min-h-screen, gradient background)
2. Features/Services overview (3-4 cards with icons)
3. About preview section
4. Testimonials carousel
5. CTA section

Make it visually impressive with gradients, shadows, and hover effects.`,

    about: `Create an engaging ABOUT page with:
${baseContext}

Include these sections:
1. Hero with page title and brief intro
2. Our Story section with company history
3. Mission & Vision cards
4. Company values/pillars (3-4 items)
5. Statistics/achievements (years in business, clients served, etc.)
6. CTA to contact

Use compelling storytelling and professional imagery.`,

    services: `Create a comprehensive SERVICES page with:
${baseContext}

Include these sections:
1. Hero with services headline
2. Service cards grid (with icons, titles, descriptions)
3. How it works / Process steps (numbered timeline)
4. Why choose us section
5. Pricing preview or CTA
6. FAQ accordion (3-5 questions)

Make services visually distinct and easy to compare.`,

    products: `Create an attractive PRODUCTS page with:
${baseContext}

Include these sections:
1. Hero with products headline
2. Product grid with cards (image, name, price/CTA)
3. Featured products section
4. Categories or filters (visual)
5. CTA to contact for custom orders

Product cards should have hover effects and clear pricing.`,

    portfolio: `Create a visually stunning PORTFOLIO page with:
${baseContext}

Include these sections:
1. Hero with portfolio/work headline
2. Portfolio grid with project cards (image, title, category)
3. Case study previews with results
4. Client logos section
5. CTA to discuss projects

Use a masonry or grid layout with hover overlays.`,

    team: `Create a professional TEAM page with:
${baseContext}

Include these sections:
1. Hero with "Meet Our Team" headline
2. Team member cards (photo, name, role, social links)
3. Company culture section
4. Join us / Careers preview
5. CTA to contact

Team cards should have hover effects revealing more info.`,

    pricing: `Create a clear PRICING page with:
${baseContext}

Include these sections:
1. Hero with pricing headline
2. Pricing cards (3 tiers: Basic, Pro, Enterprise)
3. Feature comparison table
4. FAQ about pricing
5. Money-back guarantee badge
6. CTA to get started

Highlight the recommended plan with a badge.`,

    testimonials: `Create a trust-building TESTIMONIALS page with:
${baseContext}

Include these sections:
1. Hero with testimonials headline
2. Featured testimonial (large, highlighted)
3. Testimonials grid/masonry
4. Video testimonials section (placeholders)
5. Client logos carousel
6. CTA to become a success story

Include star ratings and client photos.`,

    faq: `Create a helpful FAQ page with:
${baseContext}

Include these sections:
1. Hero with FAQ headline and search (visual only)
2. Category tabs or buttons
3. FAQ accordion sections
4. Still have questions? CTA
5. Contact support links

Use expandable accordions with smooth animations.`,

    contact: `Create a comprehensive CONTACT page with:
${baseContext}

Contact Info:
Phone: ${analysis.contact.phone || 'Available'}
Email: ${analysis.contact.email || 'contact@company.com'}
Address: ${analysis.contact.address || ''}
Hours: ${analysis.contact.hours || 'Mon-Fri 9AM-5PM'}

Include these sections:
1. Hero with contact headline
2. Contact form (name, email, phone, message, submit)
3. Contact info cards (phone, email, address)
4. Business hours
5. Map placeholder
6. Social media links

Make the form visually appealing with floating labels.`,

    blog: `Create a blog listing page with:
${baseContext}

Include these sections:
1. Hero with blog/news headline
2. Featured post (large card)
3. Blog posts grid (image, title, excerpt, date)
4. Categories sidebar
5. Newsletter signup
6. Pagination (visual only)

Blog cards should have clean typography and read more links.`,
  };

  return prompts[pageType] || prompts.home;
}

/**
 * Build complete HTML page with shared components
 */
function buildCompletePage(
  title: string,
  mainContent: string,
  sharedAssets: { header: string; footer: string; styles: string },
  analysis: AnalysisResult
): string {
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${title}</title>
  <meta name="description" content="${analysis.business.description || analysis.business.tagline || ''}">
  <script src="https://cdn.tailwindcss.com"></script>
  <script>
    tailwind.config = {
      theme: {
        extend: {
          colors: {
            primary: '${analysis.redesignBrief.primaryColor}',
            secondary: '${analysis.redesignBrief.secondaryColor}',
            accent: '${analysis.redesignBrief.accentColor}',
          }
        }
      }
    }
  </script>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link href="https://fonts.googleapis.com/css2?family=${analysis.redesignBrief.typography.headings.replace(' ', '+')}:wght@400;500;600;700&family=${analysis.redesignBrief.typography.body.replace(' ', '+')}:wght@400;500&display=swap" rel="stylesheet">
  ${sharedAssets.styles}
</head>
<body class="font-sans antialiased">
  ${sharedAssets.header}

  ${mainContent}

  ${sharedAssets.footer}

  <script>
    // Mobile menu toggle
    const mobileMenuBtn = document.getElementById('mobile-menu-btn');
    const mobileMenu = document.getElementById('mobile-menu');
    if (mobileMenuBtn && mobileMenu) {
      mobileMenuBtn.addEventListener('click', () => {
        mobileMenu.classList.toggle('hidden');
      });
    }

    // Scroll animations
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('animate-fade-in');
        }
      });
    }, { threshold: 0.1 });

    document.querySelectorAll('section').forEach(section => {
      section.style.opacity = '0';
      observer.observe(section);
    });
  </script>
</body>
</html>`;
}

/**
 * Generate a ZIP-ready structure for multi-page site
 */
export function prepareMultiPageDownload(result: MultiPageResult): Array<{ filename: string; content: string }> {
  const files: Array<{ filename: string; content: string }> = [];

  for (const page of result.pages) {
    files.push({
      filename: page.filename,
      content: page.html,
    });
  }

  return files;
}
