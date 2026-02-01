/**
 * Template-Based Generator
 * Uses pre-built, validated HTML templates with AI-generated content
 * Much more reliable than generating HTML from scratch
 *
 * Enhanced with Skills Integration for premium effects
 */

import { generateTechTemplate, type TemplateData } from '../templates/base-template';
import type { AnalysisResult } from '../types';
import type { SkillsService } from './skills-service';
import { createPromptCompiler, type PromptCompiler } from './prompt-compiler';

const OPENROUTER_API_URL = 'https://openrouter.ai/api/v1/chat/completions';
// Use Google Gemini Flash for content generation - fast, cheap, and reliable
const CONTENT_MODEL = 'google/gemini-2.0-flash-001';

interface ImageAsset {
  url: string;
  type: 'logo' | 'hero' | 'product' | 'team' | 'general';
  alt?: string;
  upscaledUrl?: string;
}

interface TemplateGeneratorOptions {
  skillsService?: SkillsService;
  enablePremiumEffects?: boolean;
}

interface GeneratedContent {
  headline: string;
  subheadline: string;
  services: Array<{ title: string; description: string }>;
  features: Array<{ title: string; description: string }>;
  testimonials: Array<{ quote: string; author: string; role: string }>;
  products?: Array<{ name: string; description: string }>;
}

// Style-specific defaults for each preset
const STYLE_CONFIGS: Record<string, {
  fonts: { heading: string; body: string };
  colorScheme: 'dark' | 'light';
  heroImages: string[];
}> = {
  tech: {
    fonts: { heading: 'Inter', body: 'Inter' },
    colorScheme: 'dark',
    heroImages: [
      'https://images.unsplash.com/photo-1531297484001-80022131f5a1?w=800&q=80',
      'https://images.unsplash.com/photo-1518770660439-4636190af475?w=800&q=80',
    ],
  },
  modern: {
    fonts: { heading: 'Inter', body: 'Inter' },
    colorScheme: 'light',
    heroImages: [
      'https://images.unsplash.com/photo-1497366216548-37526070297c?w=800&q=80',
      'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?w=800&q=80',
    ],
  },
  minimalist: {
    fonts: { heading: 'DM Sans', body: 'DM Sans' },
    colorScheme: 'light',
    heroImages: [
      'https://images.unsplash.com/photo-1494438639946-1ebd1d20bf85?w=800&q=80',
      'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=800&q=80',
    ],
  },
  bold: {
    fonts: { heading: 'Sora', body: 'Inter' },
    colorScheme: 'dark',
    heroImages: [
      'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=800&q=80',
      'https://images.unsplash.com/photo-1504384308090-c894fdcc538d?w=800&q=80',
    ],
  },
  corporate: {
    fonts: { heading: 'Plus Jakarta Sans', body: 'Inter' },
    colorScheme: 'light',
    heroImages: [
      'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?w=800&q=80',
      'https://images.unsplash.com/photo-1497366811353-6870744d04b2?w=800&q=80',
    ],
  },
  playful: {
    fonts: { heading: 'Nunito', body: 'Nunito' },
    colorScheme: 'light',
    heroImages: [
      'https://images.unsplash.com/photo-1513542789411-b6a5d4f31634?w=800&q=80',
      'https://images.unsplash.com/photo-1529156069898-49953e39b3ac?w=800&q=80',
    ],
  },
  luxury: {
    fonts: { heading: 'Playfair Display', body: 'Lato' },
    colorScheme: 'dark',
    heroImages: [
      'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=800&q=80',
      'https://images.unsplash.com/photo-1564078516393-cf04bd966897?w=800&q=80',
    ],
  },
};

/**
 * Generate website using template + AI content
 * Enhanced with Skills Integration for premium effects
 */
export async function generateFromTemplate(
  apiKey: string,
  analysis: AnalysisResult,
  images?: ImageAsset[],
  stylePreset: string = 'tech',
  options?: TemplateGeneratorOptions
): Promise<string> {
  // Step 1: Generate compelling content using AI
  const content = await generateContent(apiKey, analysis);

  // Step 2: Map images by type
  const imageMap = mapImages(images, stylePreset);

  // Step 3: Get style config
  const styleConfig = STYLE_CONFIGS[stylePreset] || STYLE_CONFIGS.modern;

  // Step 4: Get premium effects from skills if available
  let premiumCSS = '';
  let premiumScripts = '';
  let premiumCDNs = '';

  if (options?.skillsService && options?.enablePremiumEffects !== false) {
    try {
      const promptCompiler = createPromptCompiler(options.skillsService);

      // Get CSS patterns from skills
      premiumCSS = await promptCompiler.getCSSPatterns(stylePreset);

      // Get animation scripts from skills
      premiumScripts = await promptCompiler.getAnimationScripts(stylePreset);

      // Add GSAP CDN links for premium animations
      premiumCDNs = getPremiumCDNLinks(stylePreset);

      console.log('[TemplateGen] Premium effects loaded from skills');
    } catch (e) {
      console.warn('[TemplateGen] Failed to load premium effects:', e);
    }
  }

  // Step 5: Build template data with style-aware defaults
  const templateData: TemplateData = {
    businessName: analysis.business.name,
    tagline: content.headline,
    description: content.subheadline,
    primaryColor: analysis.redesignBrief.primaryColor || getDefaultColor(stylePreset, 'primary'),
    secondaryColor: analysis.redesignBrief.secondaryColor || getDefaultColor(stylePreset, 'secondary'),
    accentColor: analysis.redesignBrief.accentColor || getDefaultColor(stylePreset, 'accent'),
    headingFont: analysis.redesignBrief.typography?.headings || styleConfig.fonts.heading,
    bodyFont: analysis.redesignBrief.typography?.body || styleConfig.fonts.body,
    logoUrl: analysis.branding?.logoUrl || undefined,
    heroImage: imageMap.hero,
    services: content.services,
    features: content.features,
    testimonials: content.testimonials,
    contact: {
      phone: analysis.contact.phone,
      email: analysis.contact.email,
      address: analysis.contact.address,
    },
    socialLinks: analysis.branding?.socialLinks || {},
    products: content.products?.map((p, i) => ({
      name: p.name,
      description: p.description,
      image: imageMap.products[i] || undefined,
    })),
  };

  // Step 6: Generate HTML from template based on style
  let html: string;

  if (styleConfig.colorScheme === 'dark') {
    // Use dark theme template (tech)
    html = generateTechTemplate(templateData);
  } else {
    // Use light theme template
    html = generateLightTemplate(templateData, stylePreset);
  }

  // Step 7: Inject premium effects if available
  if (premiumCSS || premiumScripts || premiumCDNs) {
    html = injectPremiumEffects(html, premiumCSS, premiumScripts, premiumCDNs, stylePreset);
  }

  // Step 8: Validate and return
  return validateHtml(html);
}

/**
 * Get CDN links for premium animation libraries
 */
function getPremiumCDNLinks(stylePreset: string): string {
  const cdns: string[] = [
    // GSAP for professional animations
    '<script src="https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.5/gsap.min.js" defer></script>',
    '<script src="https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.5/ScrollTrigger.min.js" defer></script>',
  ];

  // Add Vanta.js for tech/bold presets (3D backgrounds)
  if (stylePreset === 'tech' || stylePreset === 'bold') {
    cdns.push('<script src="https://cdnjs.cloudflare.com/ajax/libs/three.js/r134/three.min.js" defer></script>');
    cdns.push('<script src="https://cdn.jsdelivr.net/npm/vanta@latest/dist/vanta.net.min.js" defer></script>');
  }

  return cdns.join('\n  ');
}

/**
 * Inject premium effects into HTML
 */
function injectPremiumEffects(
  html: string,
  premiumCSS: string,
  premiumScripts: string,
  premiumCDNs: string,
  stylePreset: string
): string {
  // Inject CDN links before </head>
  if (premiumCDNs) {
    html = html.replace('</head>', `  ${premiumCDNs}\n</head>`);
  }

  // Inject premium CSS before </style> or create new style block
  if (premiumCSS) {
    const humanDesignCSS = getHumanDesignCSS(stylePreset);
    const fullCSS = `${humanDesignCSS}\n${premiumCSS}`;

    if (html.includes('</style>')) {
      // Find the last </style> and inject before it
      const lastStyleIndex = html.lastIndexOf('</style>');
      html = html.slice(0, lastStyleIndex) + `\n    /* Premium Effects */\n    ${fullCSS}\n  ` + html.slice(lastStyleIndex);
    } else {
      // Add new style block before </head>
      html = html.replace('</head>', `  <style>\n    /* Premium Effects */\n    ${fullCSS}\n  </style>\n</head>`);
    }
  }

  // Inject premium scripts before </body>
  if (premiumScripts) {
    const gsapAnimations = getGSAPAnimations(stylePreset);
    const fullScripts = `
  <script>
    // Premium Effects - Human Design Touches
    document.addEventListener('DOMContentLoaded', function() {
      ${premiumScripts}

      ${gsapAnimations}
    });
  </script>`;

    html = html.replace('</body>', `${fullScripts}\n</body>`);
  } else {
    // Even without skill scripts, add default GSAP animations
    const defaultAnimations = getGSAPAnimations(stylePreset);
    if (defaultAnimations) {
      const defaultScript = `
  <script>
    // GSAP Scroll Animations
    document.addEventListener('DOMContentLoaded', function() {
      if (typeof gsap !== 'undefined' && typeof ScrollTrigger !== 'undefined') {
        gsap.registerPlugin(ScrollTrigger);
        ${defaultAnimations}
      }
    });
  </script>`;
      html = html.replace('</body>', `${defaultScript}\n</body>`);
    }
  }

  return html;
}

/**
 * Get human design CSS patterns (anti-AI look)
 */
function getHumanDesignCSS(stylePreset: string): string {
  // Noise texture overlay for organic feel
  const noiseTexture = `
    /* Noise texture overlay - adds organic warmth */
    body::before {
      content: '';
      position: fixed;
      top: 0;
      left: 0;
      width: 100%;
      height: 100%;
      opacity: 0.03;
      pointer-events: none;
      z-index: 9999;
      background-image: url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)'/%3E%3C/svg%3E");
    }`;

  // Float animation for subtle movement
  const floatAnimation = `
    /* Gentle float animation */
    @keyframes float {
      0%, 100% { transform: translateY(0px); }
      50% { transform: translateY(-10px); }
    }
    .float-animation {
      animation: float 6s ease-in-out infinite;
    }`;

  // Lift hover effect for cards
  const liftHover = `
    /* Lift on hover */
    .lift-hover {
      transition: transform 0.3s cubic-bezier(0.34, 1.56, 0.64, 1), box-shadow 0.3s ease;
    }
    .lift-hover:hover {
      transform: translateY(-8px);
      box-shadow: 0 20px 40px -10px rgba(0, 0, 0, 0.15);
    }`;

  let styleSpecificCSS = '';

  // Glassmorphism for tech/modern presets
  if (stylePreset === 'tech' || stylePreset === 'modern') {
    styleSpecificCSS += `
    /* Glassmorphism effect */
    .glass {
      background: rgba(255, 255, 255, 0.1);
      backdrop-filter: blur(10px);
      -webkit-backdrop-filter: blur(10px);
      border: 1px solid rgba(255, 255, 255, 0.18);
    }`;
  }

  // Glow effect for tech/bold presets
  if (stylePreset === 'tech' || stylePreset === 'bold') {
    styleSpecificCSS += `
    /* Glow effect on buttons */
    .glow-hover:hover {
      box-shadow: 0 0 30px var(--primary-color, #7C3AED);
    }`;
  }

  // Stagger reveal animation
  const staggerReveal = `
    /* Stagger reveal for sections */
    .reveal {
      opacity: 0;
      transform: translateY(30px);
    }
    .reveal.active {
      opacity: 1;
      transform: translateY(0);
      transition: opacity 0.6s ease, transform 0.6s cubic-bezier(0.34, 1.56, 0.64, 1);
    }`;

  return `${noiseTexture}\n${floatAnimation}\n${liftHover}\n${styleSpecificCSS}\n${staggerReveal}`;
}

/**
 * Get GSAP animations based on style preset
 */
function getGSAPAnimations(stylePreset: string): string {
  // Base GSAP animations
  const baseAnimations = `
        // Staggered reveal for sections
        gsap.utils.toArray('section').forEach((section, i) => {
          const elements = section.querySelectorAll('h2, h3, p, .grid > div, form');
          gsap.from(elements, {
            scrollTrigger: {
              trigger: section,
              start: 'top 80%',
              toggleActions: 'play none none reverse'
            },
            y: 50,
            opacity: 0,
            duration: 0.8,
            stagger: 0.1,
            ease: 'back.out(1.7)'
          });
        });

        // Hero section entrance
        gsap.from('header', { y: -100, opacity: 0, duration: 1, ease: 'power3.out' });
        gsap.from('main > section:first-child h1', { y: 50, opacity: 0, duration: 1, delay: 0.3, ease: 'back.out(1.7)' });
        gsap.from('main > section:first-child p', { y: 30, opacity: 0, duration: 0.8, delay: 0.5, ease: 'power2.out' });
        gsap.from('main > section:first-child a', { y: 20, opacity: 0, duration: 0.6, delay: 0.7, stagger: 0.1, ease: 'power2.out' });`;

  let styleSpecificAnimations = '';

  // Add magnetic button effect for tech preset
  if (stylePreset === 'tech' || stylePreset === 'bold') {
    styleSpecificAnimations += `

        // Magnetic buttons
        document.querySelectorAll('a[href="#contact"]').forEach(btn => {
          btn.addEventListener('mousemove', (e) => {
            const rect = btn.getBoundingClientRect();
            const x = e.clientX - rect.left - rect.width / 2;
            const y = e.clientY - rect.top - rect.height / 2;
            gsap.to(btn, { x: x * 0.3, y: y * 0.3, duration: 0.3 });
          });
          btn.addEventListener('mouseleave', () => {
            gsap.to(btn, { x: 0, y: 0, duration: 0.5, ease: 'elastic.out(1, 0.3)' });
          });
        });`;
  }

  // Add parallax effect for luxury/modern presets
  if (stylePreset === 'luxury' || stylePreset === 'modern') {
    styleSpecificAnimations += `

        // Subtle parallax on hero image
        const heroImg = document.querySelector('main > section:first-child img');
        if (heroImg) {
          gsap.to(heroImg, {
            scrollTrigger: {
              trigger: heroImg,
              start: 'top bottom',
              end: 'bottom top',
              scrub: 1
            },
            y: -50,
            ease: 'none'
          });
        }`;
  }

  // Add Vanta.js background for tech preset
  if (stylePreset === 'tech') {
    styleSpecificAnimations += `

        // Vanta.js animated background
        if (typeof VANTA !== 'undefined') {
          const heroSection = document.querySelector('main > section:first-child');
          if (heroSection) {
            VANTA.NET({
              el: heroSection,
              mouseControls: true,
              touchControls: true,
              gyroControls: false,
              minHeight: 200.00,
              minWidth: 200.00,
              scale: 1.00,
              scaleMobile: 1.00,
              color: 0x7C3AED,
              backgroundColor: 0x0F172A,
              points: 10.00,
              maxDistance: 20.00,
              spacing: 16.00
            });
          }
        }`;
  }

  return baseAnimations + styleSpecificAnimations;
}

/**
 * Get default color for style preset
 */
function getDefaultColor(preset: string, type: 'primary' | 'secondary' | 'accent'): string {
  const colors: Record<string, Record<string, string>> = {
    tech: { primary: '#7C3AED', secondary: '#1F2937', accent: '#EC4899' },
    modern: { primary: '#2563EB', secondary: '#F3F4F6', accent: '#06B6D4' },
    minimalist: { primary: '#18181B', secondary: '#FAFAFA', accent: '#71717A' },
    bold: { primary: '#DC2626', secondary: '#0F172A', accent: '#F97316' },
    corporate: { primary: '#1E40AF', secondary: '#F8FAFC', accent: '#3B82F6' },
    playful: { primary: '#8B5CF6', secondary: '#FDF4FF', accent: '#F472B6' },
    luxury: { primary: '#B45309', secondary: '#1C1917', accent: '#D4AF37' },
  };
  return colors[preset]?.[type] || colors.modern[type];
}

/**
 * Generate light theme template
 */
function generateLightTemplate(data: TemplateData, stylePreset: string): string {
  const {
    businessName,
    tagline,
    description,
    primaryColor,
    secondaryColor,
    accentColor,
    headingFont,
    bodyFont,
    logoUrl,
    heroImage,
    services,
    features,
    testimonials,
    contact,
    socialLinks,
    products,
  } = data;

  const logo = logoUrl
    ? `<img src="${logoUrl}" alt="${businessName}" class="h-10 w-auto">`
    : `<span class="text-2xl font-bold text-gray-900">${businessName}</span>`;

  const serviceCards = services.slice(0, 6).map(s => `
        <div class="group p-6 bg-white rounded-2xl border border-gray-200 shadow-sm hover:shadow-lg hover:border-[${primaryColor}]/30 transition-all duration-300">
          <div class="w-12 h-12 bg-[${primaryColor}]/10 rounded-xl flex items-center justify-center mb-4">
            <svg class="w-6 h-6 text-[${primaryColor}]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 10V3L4 14h7v7l9-11h-7z"/>
            </svg>
          </div>
          <h3 class="text-xl font-semibold text-gray-900 mb-2">${s.title}</h3>
          <p class="text-gray-600">${s.description}</p>
        </div>`).join('\n');

  const productCards = (products || []).slice(0, 4).map(p => `
        <div class="group relative overflow-hidden rounded-2xl bg-white border border-gray-200 shadow-sm hover:shadow-lg transition-all duration-300">
          <div class="aspect-[4/3] overflow-hidden">
            <img src="${p.image || 'https://images.unsplash.com/photo-1531297484001-80022131f5a1?w=600&q=80'}"
                 alt="${p.name}"
                 class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                 loading="lazy">
          </div>
          <div class="p-6">
            <h3 class="text-lg font-semibold text-gray-900 mb-2">${p.name}</h3>
            <p class="text-gray-600 text-sm mb-4">${p.description}</p>
            <a href="#contact" class="inline-flex items-center text-[${primaryColor}] hover:text-[${accentColor}] font-medium transition-colors">
              Learn More
              <svg class="w-4 h-4 ml-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7"/>
              </svg>
            </a>
          </div>
        </div>`).join('\n');

  const testimonialCards = testimonials.slice(0, 3).map(t => `
        <div class="p-6 bg-white rounded-2xl border border-gray-200 shadow-sm">
          <div class="flex gap-1 text-yellow-400 mb-4">
            ${[1,2,3,4,5].map(() => '<svg class="w-5 h-5 fill-current" viewBox="0 0 20 20"><path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z"/></svg>').join('')}
          </div>
          <blockquote class="text-gray-700 mb-4">"${t.quote}"</blockquote>
          <div class="flex items-center gap-3">
            <div class="w-10 h-10 rounded-full bg-[${primaryColor}] flex items-center justify-center text-white font-bold">
              ${t.author.charAt(0)}
            </div>
            <div>
              <div class="font-medium text-gray-900">${t.author}</div>
              ${t.role ? `<div class="text-sm text-gray-500">${t.role}</div>` : ''}
            </div>
          </div>
        </div>`).join('\n');

  const socialIcons = Object.entries(socialLinks).map(([platform, url]) => {
    const icons: Record<string, string> = {
      facebook: '<path d="M18 2h-3a5 5 0 00-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 011-1h3z"/>',
      twitter: '<path d="M23 3a10.9 10.9 0 01-3.14 1.53 4.48 4.48 0 00-7.86 3v1A10.66 10.66 0 013 4s-4 9 5 13a11.64 11.64 0 01-7 2c9 5 20 0 20-11.5a4.5 4.5 0 00-.08-.83A7.72 7.72 0 0023 3z"/>',
      instagram: '<rect x="2" y="2" width="20" height="20" rx="5" ry="5"/><path d="M16 11.37A4 4 0 1112.63 8 4 4 0 0116 11.37z"/><line x1="17.5" y1="6.5" x2="17.51" y2="6.5"/>',
      linkedin: '<path d="M16 8a6 6 0 016 6v7h-4v-7a2 2 0 00-2-2 2 2 0 00-2 2v7h-4v-7a6 6 0 016-6z"/><rect x="2" y="9" width="4" height="12"/><circle cx="4" cy="4" r="2"/>',
    };
    return `
        <a href="${url}" target="_blank" rel="noopener noreferrer" class="w-10 h-10 flex items-center justify-center rounded-full bg-gray-100 hover:bg-[${primaryColor}] text-gray-600 hover:text-white transition-all duration-300" aria-label="${platform}">
          <svg class="w-5 h-5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">${icons[platform.toLowerCase()] || ''}</svg>
        </a>`;
  }).join('\n');

  // Add style-specific classes
  const styleClasses = getStyleSpecificClasses(stylePreset);

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <meta name="description" content="${description}">
  <title>${businessName} - ${tagline}</title>

  <!-- Tailwind CSS -->
  <script src="https://cdn.tailwindcss.com"></script>
  <script>
    tailwind.config = {
      theme: {
        extend: {
          fontFamily: {
            heading: ['${headingFont}', 'sans-serif'],
            body: ['${bodyFont}', 'sans-serif'],
          }
        }
      }
    }
  </script>

  <!-- Google Fonts -->
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=${headingFont.replace(/ /g, '+')}:wght@400;500;600;700&family=${bodyFont.replace(/ /g, '+')}:wght@400;500&display=swap" rel="stylesheet">

  <style>
    html { scroll-behavior: smooth; }
    body { font-family: '${bodyFont}', sans-serif; }
    h1, h2, h3, h4, h5, h6 { font-family: '${headingFont}', sans-serif; }
    ${styleClasses.customCSS}
  </style>
</head>
<body class="bg-white text-gray-900 antialiased">
  <!-- Skip Link -->
  <a href="#main" class="sr-only focus:not-sr-only focus:absolute focus:top-4 focus:left-4 bg-[${primaryColor}] text-white px-4 py-2 rounded-lg z-50">
    Skip to main content
  </a>

  <!-- Header -->
  <header class="fixed top-0 left-0 right-0 z-40 bg-white/90 backdrop-blur-lg border-b border-gray-100">
    <nav class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div class="flex items-center justify-between h-16">
        <a href="/" class="flex items-center">
          ${logo}
        </a>

        <div class="hidden md:flex items-center gap-8">
          <a href="#services" class="text-gray-600 hover:text-[${primaryColor}] transition-colors">Services</a>
          ${products && products.length > 0 ? `<a href="#products" class="text-gray-600 hover:text-[${primaryColor}] transition-colors">Products</a>` : ''}
          <a href="#about" class="text-gray-600 hover:text-[${primaryColor}] transition-colors">About</a>
          <a href="#contact" class="text-gray-600 hover:text-[${primaryColor}] transition-colors">Contact</a>
        </div>

        <div class="flex items-center gap-4">
          <a href="#contact" class="hidden sm:inline-flex items-center px-5 py-2.5 bg-[${primaryColor}] text-white font-medium rounded-lg hover:bg-[${primaryColor}]/90 transition-all shadow-lg shadow-[${primaryColor}]/25">
            Get Started
          </a>

          <!-- Mobile Menu Button -->
          <button id="mobile-menu-btn" class="md:hidden p-2 text-gray-600 hover:text-[${primaryColor}]" aria-label="Open menu">
            <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6h16M4 12h16M4 18h16"/>
            </svg>
          </button>
        </div>
      </div>
    </nav>

    <!-- Mobile Menu -->
    <div id="mobile-menu" class="hidden md:hidden bg-white border-t border-gray-100">
      <div class="px-4 py-4 space-y-2">
        <a href="#services" class="block py-2 text-gray-600 hover:text-[${primaryColor}]">Services</a>
        ${products && products.length > 0 ? `<a href="#products" class="block py-2 text-gray-600 hover:text-[${primaryColor}]">Products</a>` : ''}
        <a href="#about" class="block py-2 text-gray-600 hover:text-[${primaryColor}]">About</a>
        <a href="#contact" class="block py-2 text-gray-600 hover:text-[${primaryColor}]">Contact</a>
        <a href="#contact" class="block py-2 px-4 bg-[${primaryColor}] text-white font-medium rounded-lg text-center">Get Started</a>
      </div>
    </div>
  </header>

  <main id="main">
    <!-- Hero Section -->
    <section class="relative min-h-screen flex items-center pt-16 overflow-hidden ${styleClasses.heroBg}">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div class="grid lg:grid-cols-2 gap-12 items-center">
          <div>
            <h1 class="text-4xl sm:text-5xl lg:text-6xl font-bold leading-tight mb-6 ${styleClasses.headlineClass}">
              ${tagline}
            </h1>
            <p class="text-xl text-gray-600 mb-8 max-w-lg">
              ${description}
            </p>
            <div class="flex flex-wrap gap-4 mb-6">
              <a href="#contact" class="inline-flex items-center px-6 py-3 bg-[${primaryColor}] text-white font-semibold rounded-lg hover:bg-[${primaryColor}]/90 transition-all shadow-lg shadow-[${primaryColor}]/25">
                Get Started
                <svg class="w-5 h-5 ml-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 8l4 4m0 0l-4 4m4-4H3"/>
                </svg>
              </a>
              <a href="#about" class="inline-flex items-center px-6 py-3 border-2 border-gray-200 text-gray-700 font-semibold rounded-lg hover:border-[${primaryColor}] hover:text-[${primaryColor}] transition-all">
                Learn More
              </a>
            </div>
          </div>

          <div class="relative">
            <div class="relative rounded-2xl overflow-hidden shadow-2xl">
              <img src="${heroImage || 'https://images.unsplash.com/photo-1497366216548-37526070297c?w=800&q=80'}"
                   alt="${businessName}"
                   class="w-full h-auto rounded-2xl"
                   loading="eager">
            </div>
            <!-- Decorative elements -->
            <div class="absolute -top-4 -right-4 w-24 h-24 bg-[${primaryColor}]/10 rounded-full blur-2xl"></div>
            <div class="absolute -bottom-4 -left-4 w-32 h-32 bg-[${accentColor}]/10 rounded-full blur-2xl"></div>
          </div>
        </div>
      </div>
    </section>

    <!-- Services Section -->
    <section id="services" class="py-20 bg-gray-50">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="text-center mb-16">
          <h2 class="text-3xl sm:text-4xl font-bold text-gray-900 mb-4">What We Offer</h2>
          <p class="text-gray-600 max-w-2xl mx-auto">Discover our range of services designed to meet your needs.</p>
        </div>

        <div class="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          ${serviceCards}
        </div>
      </div>
    </section>

    ${products && products.length > 0 ? `
    <!-- Products Section -->
    <section id="products" class="py-20 bg-white">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="text-center mb-16">
          <h2 class="text-3xl sm:text-4xl font-bold text-gray-900 mb-4">Featured Products</h2>
          <p class="text-gray-600 max-w-2xl mx-auto">Explore our collection of premium products.</p>
        </div>

        <div class="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
          ${productCards}
        </div>
      </div>
    </section>
    ` : ''}

    <!-- About Section -->
    <section id="about" class="py-20 bg-white">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="grid lg:grid-cols-2 gap-12 items-center">
          <div>
            <h2 class="text-3xl sm:text-4xl font-bold text-gray-900 mb-6">Why Choose ${businessName}?</h2>
            <div class="space-y-6">
              ${features.slice(0, 4).map(f => `
              <div class="flex gap-4">
                <div class="flex-shrink-0 w-12 h-12 bg-[${primaryColor}]/10 rounded-xl flex items-center justify-center">
                  <svg class="w-6 h-6 text-[${primaryColor}]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"/>
                  </svg>
                </div>
                <div>
                  <h3 class="text-lg font-semibold text-gray-900 mb-1">${f.title}</h3>
                  <p class="text-gray-600">${f.description}</p>
                </div>
              </div>`).join('\n')}
            </div>
          </div>
          <div class="relative">
            <div class="rounded-2xl overflow-hidden shadow-xl">
              <img src="https://images.unsplash.com/photo-1552664730-d307ca884978?w=800&q=80"
                   alt="About ${businessName}"
                   class="w-full h-auto rounded-2xl"
                   loading="lazy">
            </div>
          </div>
        </div>
      </div>
    </section>

    ${testimonials.length > 0 ? `
    <!-- Testimonials Section -->
    <section class="py-20 bg-gray-50">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="text-center mb-16">
          <h2 class="text-3xl sm:text-4xl font-bold text-gray-900 mb-4">What Our Customers Say</h2>
          <p class="text-gray-600 max-w-2xl mx-auto">Don't just take our word for it.</p>
        </div>

        <div class="grid md:grid-cols-3 gap-6">
          ${testimonialCards}
        </div>
      </div>
    </section>
    ` : ''}

    <!-- Contact Section -->
    <section id="contact" class="py-20 bg-white">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="grid lg:grid-cols-2 gap-12">
          <div>
            <h2 class="text-3xl sm:text-4xl font-bold text-gray-900 mb-6">Get In Touch</h2>
            <p class="text-gray-600 mb-8">Have questions? We'd love to hear from you. Send us a message and we'll respond as soon as possible.</p>

            <div class="space-y-4">
              ${contact.email ? `
              <div class="flex items-center gap-4">
                <div class="w-12 h-12 bg-[${primaryColor}]/10 rounded-xl flex items-center justify-center">
                  <svg class="w-6 h-6 text-[${primaryColor}]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"/>
                  </svg>
                </div>
                <div>
                  <div class="text-sm text-gray-500">Email</div>
                  <a href="mailto:${contact.email}" class="text-gray-900 hover:text-[${primaryColor}]">${contact.email}</a>
                </div>
              </div>
              ` : ''}
              ${contact.phone ? `
              <div class="flex items-center gap-4">
                <div class="w-12 h-12 bg-[${primaryColor}]/10 rounded-xl flex items-center justify-center">
                  <svg class="w-6 h-6 text-[${primaryColor}]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z"/>
                  </svg>
                </div>
                <div>
                  <div class="text-sm text-gray-500">Phone</div>
                  <a href="tel:${contact.phone}" class="text-gray-900 hover:text-[${primaryColor}]">${contact.phone}</a>
                </div>
              </div>
              ` : ''}
              ${contact.address ? `
              <div class="flex items-center gap-4">
                <div class="w-12 h-12 bg-[${primaryColor}]/10 rounded-xl flex items-center justify-center">
                  <svg class="w-6 h-6 text-[${primaryColor}]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"/>
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"/>
                  </svg>
                </div>
                <div>
                  <div class="text-sm text-gray-500">Address</div>
                  <span class="text-gray-900">${contact.address}</span>
                </div>
              </div>
              ` : ''}
            </div>
          </div>

          <div class="bg-gray-50 rounded-2xl p-8 border border-gray-100">
            <form class="space-y-6">
              <div>
                <label for="name" class="block text-sm font-medium text-gray-700 mb-2">Name</label>
                <input type="text" id="name" name="name" required
                       class="w-full px-4 py-3 bg-white border border-gray-200 rounded-lg text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-[${primaryColor}] focus:border-transparent"
                       placeholder="Your name">
              </div>
              <div>
                <label for="email" class="block text-sm font-medium text-gray-700 mb-2">Email</label>
                <input type="email" id="email" name="email" required
                       class="w-full px-4 py-3 bg-white border border-gray-200 rounded-lg text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-[${primaryColor}] focus:border-transparent"
                       placeholder="your@email.com">
              </div>
              <div>
                <label for="message" class="block text-sm font-medium text-gray-700 mb-2">Message</label>
                <textarea id="message" name="message" rows="4" required
                          class="w-full px-4 py-3 bg-white border border-gray-200 rounded-lg text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-[${primaryColor}] focus:border-transparent resize-none"
                          placeholder="Your message..."></textarea>
              </div>
              <button type="submit"
                      class="w-full px-6 py-3 bg-[${primaryColor}] text-white font-semibold rounded-lg hover:bg-[${primaryColor}]/90 transition-all shadow-lg shadow-[${primaryColor}]/25">
                Send Message
              </button>
            </form>
          </div>
        </div>
      </div>
    </section>
  </main>

  <!-- Footer -->
  <footer class="bg-gray-900 text-white">
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div class="grid md:grid-cols-4 gap-8 mb-8">
        <div class="md:col-span-2">
          <span class="text-2xl font-bold">${businessName}</span>
          <p class="mt-4 text-gray-400 max-w-md">${description}</p>
        </div>
        <div>
          <h4 class="font-semibold text-white mb-4">Quick Links</h4>
          <ul class="space-y-2">
            <li><a href="#services" class="text-gray-400 hover:text-white transition-colors">Services</a></li>
            ${products && products.length > 0 ? `<li><a href="#products" class="text-gray-400 hover:text-white transition-colors">Products</a></li>` : ''}
            <li><a href="#about" class="text-gray-400 hover:text-white transition-colors">About</a></li>
            <li><a href="#contact" class="text-gray-400 hover:text-white transition-colors">Contact</a></li>
          </ul>
        </div>
        <div>
          <h4 class="font-semibold text-white mb-4">Connect</h4>
          <div class="flex gap-3">
            ${socialIcons}
          </div>
        </div>
      </div>
      <div class="border-t border-gray-800 pt-8 text-center text-gray-500">
        <p>&copy; ${new Date().getFullYear()} ${businessName}. All rights reserved.</p>
      </div>
    </div>
  </footer>

  <script>
    // Mobile menu toggle
    const mobileMenuBtn = document.getElementById('mobile-menu-btn');
    const mobileMenu = document.getElementById('mobile-menu');

    mobileMenuBtn?.addEventListener('click', () => {
      mobileMenu?.classList.toggle('hidden');
    });

    // Close mobile menu when clicking a link
    mobileMenu?.querySelectorAll('a').forEach(link => {
      link.addEventListener('click', () => {
        mobileMenu.classList.add('hidden');
      });
    });

    // Smooth scroll for anchor links
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
      anchor.addEventListener('click', function (e) {
        e.preventDefault();
        const target = document.querySelector(this.getAttribute('href'));
        if (target) {
          target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      });
    });
  </script>
</body>
</html>`;
}

/**
 * Get style-specific CSS classes
 */
function getStyleSpecificClasses(preset: string): {
  heroBg: string;
  headlineClass: string;
  customCSS: string;
} {
  const styles: Record<string, { heroBg: string; headlineClass: string; customCSS: string }> = {
    modern: {
      heroBg: 'bg-gradient-to-br from-gray-50 to-white',
      headlineClass: 'text-gray-900',
      customCSS: '',
    },
    minimalist: {
      heroBg: 'bg-white',
      headlineClass: 'text-gray-900 font-light',
      customCSS: `
        h1, h2, h3 { letter-spacing: -0.02em; }
        .rounded-2xl { border-radius: 0.5rem; }
      `,
    },
    bold: {
      heroBg: 'bg-gradient-to-br from-gray-100 to-gray-50',
      headlineClass: 'text-gray-900 uppercase tracking-tight',
      customCSS: `
        h1 { font-weight: 900; }
        h2 { font-weight: 800; }
      `,
    },
    corporate: {
      heroBg: 'bg-gradient-to-b from-slate-50 to-white',
      headlineClass: 'text-slate-900',
      customCSS: `
        body { color: #334155; }
      `,
    },
    playful: {
      heroBg: 'bg-gradient-to-br from-purple-50 via-pink-50 to-orange-50',
      headlineClass: 'text-gray-900',
      customCSS: `
        .rounded-2xl { border-radius: 1.5rem; }
        button, a[href="#contact"] { border-radius: 9999px; }
      `,
    },
    luxury: {
      heroBg: 'bg-gradient-to-b from-stone-50 to-white',
      headlineClass: 'text-stone-900 font-normal italic',
      customCSS: `
        h1, h2 { font-weight: 400; }
        body { letter-spacing: 0.025em; }
      `,
    },
  };
  return styles[preset] || styles.modern;
}

/**
 * Generate compelling content using AI
 */
async function generateContent(
  apiKey: string,
  analysis: AnalysisResult
): Promise<GeneratedContent> {
  const prompt = `Generate compelling website content for this business. Return ONLY valid JSON.

Business: ${analysis.business.name}
Type: ${analysis.business.type}
Current Tagline: ${analysis.business.tagline || 'N/A'}
Current Description: ${analysis.business.description || 'N/A'}
Services: ${analysis.services.join(', ')}

Generate this JSON structure:
{
  "headline": "Short, powerful headline (max 8 words)",
  "subheadline": "Benefit-focused description (max 30 words)",
  "services": [
    {"title": "Service name", "description": "Benefit-focused description (max 20 words)"}
  ],
  "features": [
    {"title": "Why choose us point", "description": "Explanation (max 20 words)"}
  ],
  "testimonials": [
    {"quote": "Realistic customer testimonial (max 30 words)", "author": "Name", "role": "Title, Company"}
  ],
  "products": [
    {"name": "Product name", "description": "Product benefit (max 15 words)"}
  ]
}

Requirements:
- 4-6 services based on what they actually offer
- 3-4 features/reasons to choose them
- 3 realistic testimonials with specific results mentioned
- 3-4 products if applicable (retail/tech businesses)
- All content must be professional and benefit-focused
- NO placeholder text, NO generic content
- Headline should create urgency or intrigue`;

  try {
    const response = await fetch(OPENROUTER_API_URL, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
        'HTTP-Referer': 'https://redesign.ai',
        'X-Title': 'ReDesign.ai',
      },
      body: JSON.stringify({
        model: CONTENT_MODEL,
        messages: [
          {
            role: 'system',
            content: 'You are a conversion copywriter. Return ONLY valid JSON, no markdown, no explanation.',
          },
          { role: 'user', content: prompt },
        ],
        max_tokens: 2000,
        temperature: 0.7,
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error('Content generation failed:', response.status, errorText);
      return getFallbackContent(analysis);
    }

    const data = await response.json() as { choices: Array<{ message: { content: string } }> };
    const contentStr = data.choices[0]?.message?.content || '';
    console.log('AI content generated successfully:', contentStr.substring(0, 100) + '...');

    // Clean and parse JSON
    let cleanJson = contentStr.trim();
    if (cleanJson.startsWith('```')) {
      cleanJson = cleanJson.replace(/^```(?:json)?\n?/, '').replace(/\n?```$/, '');
    }

    try {
      return JSON.parse(cleanJson) as GeneratedContent;
    } catch {
      console.error('Failed to parse content JSON, using fallback');
      return getFallbackContent(analysis);
    }
  } catch (error) {
    console.error('Content generation error:', error);
    return getFallbackContent(analysis);
  }
}

/**
 * Fallback content if AI fails
 */
function getFallbackContent(analysis: AnalysisResult): GeneratedContent {
  return {
    headline: analysis.business.tagline || `Welcome to ${analysis.business.name}`,
    subheadline: analysis.business.description || `Providing quality ${analysis.business.type} services to meet your needs.`,
    services: analysis.services.slice(0, 6).map(s => ({
      title: s,
      description: `Professional ${s.toLowerCase()} services tailored to your requirements.`,
    })),
    features: [
      { title: 'Quality Service', description: 'We deliver exceptional results every time.' },
      { title: 'Expert Team', description: 'Our experienced professionals are here to help.' },
      { title: 'Customer Focus', description: 'Your satisfaction is our top priority.' },
      { title: 'Trusted Partner', description: 'Building lasting relationships through reliability.' },
    ],
    testimonials: [
      { quote: 'Excellent service and professional team. Highly recommended!', author: 'John D.', role: 'Customer' },
      { quote: 'They exceeded our expectations. Will definitely use again.', author: 'Sarah M.', role: 'Customer' },
      { quote: 'Outstanding quality and attention to detail.', author: 'Michael R.', role: 'Customer' },
    ],
    products: [],
  };
}

/**
 * Map images by type
 */
function mapImages(images?: ImageAsset[], stylePreset: string = 'modern'): { hero?: string; products: string[]; team?: string } {
  const styleConfig = STYLE_CONFIGS[stylePreset] || STYLE_CONFIGS.modern;

  if (!images || images.length === 0) {
    return {
      hero: styleConfig.heroImages[0],
      products: [],
    };
  }

  const hero = images.find(i => i.type === 'hero')?.upscaledUrl || images.find(i => i.type === 'hero')?.url;
  const products = images.filter(i => i.type === 'product').map(i => i.upscaledUrl || i.url);
  const team = images.find(i => i.type === 'team')?.upscaledUrl || images.find(i => i.type === 'team')?.url;

  return {
    hero: hero || images[0]?.upscaledUrl || images[0]?.url || styleConfig.heroImages[0],
    products,
    team,
  };
}

/**
 * Validate and fix HTML
 */
function validateHtml(html: string): string {
  // Ensure DOCTYPE
  if (!html.trim().toLowerCase().startsWith('<!doctype')) {
    html = '<!DOCTYPE html>\n' + html;
  }

  // Basic structure validation
  const hasHtml = /<html/i.test(html);
  const hasHead = /<head/i.test(html);
  const hasBody = /<body/i.test(html);

  if (!hasHtml || !hasHead || !hasBody) {
    console.error('Invalid HTML structure detected');
  }

  return html;
}
