/**
 * Bundled Skills - Auto-generated at build time
 * DO NOT EDIT MANUALLY - Run `npm run sync-skills` to regenerate
 *
 * This file provides zero-latency access to critical skills
 * Skills are parsed from markdown files and bundled into the worker
 */

import type { ParsedSkill } from '../db/skills-queries';

/**
 * Pre-bundled skills for immediate access
 * Full skill content is synced from markdown files via scripts/sync-skills.ts
 */
export const BUNDLED_SKILLS: Record<string, ParsedSkill> = {
  'nanobanana-pro': {
    id: 'skill_nanobanana',
    name: 'nanobanana-pro',
    category: 'image',
    version: 1,
    content: '# Nanobanana Pro - AI Image Generation Skill\n\nGoogle\'s Gemini image model for professional image generation.',
    priority: 10,
    is_active: 1,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
    promptTemplates: {
      hero: `[Brand description] hero image for website,
[product/service] prominently featured,
modern web design aesthetic, clean composition,
negative space for text overlay, [brand colors],
professional photography style, 16:9 aspect ratio`,
      product: `[Product name] product photography,
ecommerce-ready, white background,
studio lighting with soft shadows,
hero-shot angle, sharp focus on [key feature],
clean professional style, 1:1 aspect ratio`,
      team: `Professional headshot style,
[person description], warm and approachable expression,
neutral background with subtle gradient,
soft studio lighting, fashion editorial quality,
3:4 aspect ratio`,
      about: `Modern office interior or workspace,
clean design, natural light, professional atmosphere,
high quality, 16:9 aspect ratio`,
      medical: `[Diagram type] of [anatomical structure/process],
[view angle: cross-section/lateral/anterior/exploded],
medical textbook style with clear text labels,
professional scientific illustration,
white background, publication-ready quality`,
    },
    styleKeywords: [
      'ecommerce-ready', 'studio lighting', 'hero-shot', 'flatlay', 'product shoot',
      'cinematic', 'fashion editorial', 'documentary', 'portrait', 'macro',
      'golden hour', 'soft shadows', 'dramatic spotlight', 'natural daylight', 'neon glow',
      'minimalist', 'futuristic', 'boho', 'luxury', 'gritty', 'ethereal',
      '85mm lens', 'f/1.8 aperture', 'shallow depth of field', 'bokeh background',
      'publication-ready', '4K', 'high quality', 'professional',
    ],
    checklists: {
      promptQuality: [
        'Specific subject (not generic)',
        'View angle/composition defined',
        'Style explicitly stated',
        'Color palette or mood described',
        'Lighting conditions mentioned',
        'Aspect ratio appropriate for use',
        'Technical quality level (publication-ready, etc.)',
        'Background specified (white/transparent/contextual)',
      ],
      aspectRatios: [
        '1:1 - Product shots, icons',
        '16:9 - Hero images, banners',
        '3:4 - Team photos, portraits',
        '21:9 - Ultra-wide panoramas',
        '9:16 - Mobile stories, vertical',
      ],
    },
  },

  'premium-web-design': {
    id: 'skill_premium_design',
    name: 'premium-web-design',
    category: 'design',
    version: 1,
    content: '# Premium Web Design Skill\n\nCreate award-winning, Awwwards-quality websites.',
    priority: 10,
    is_active: 1,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
    promptTemplates: {
      glassmorphism: `.glass-card {
  background: rgba(255, 255, 255, 0.1);
  backdrop-filter: blur(12px);
  -webkit-backdrop-filter: blur(12px);
  border: 1px solid rgba(255, 255, 255, 0.15);
  border-radius: 16px;
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.1);
}`,
      gradientText: `.gradient-text {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 50%, #ec4899 100%);
  -webkit-background-clip: text;
  background-clip: text;
  -webkit-text-fill-color: transparent;
}`,
      noiseTexture: `.noise-overlay::after {
  content: '';
  position: absolute;
  inset: 0;
  background-image: url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.8' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noise)'/%3E%3C/svg%3E");
  opacity: 0.03;
  pointer-events: none;
  z-index: 1;
}`,
      glowEffect: `.glow {
  box-shadow:
    0 0 20px rgba(124, 58, 237, 0.4),
    0 0 40px rgba(124, 58, 237, 0.2),
    0 0 60px rgba(124, 58, 237, 0.1);
}`,
      liftHover: `.lift {
  transition: transform 0.3s ease, box-shadow 0.3s ease;
}
.lift:hover {
  transform: translateY(-8px);
  box-shadow: 0 20px 40px rgba(0, 0, 0, 0.15);
}`,
      magneticButton: `document.querySelectorAll('.magnetic-btn').forEach(btn => {
  btn.addEventListener('mousemove', (e) => {
    const rect = btn.getBoundingClientRect();
    const x = e.clientX - rect.left - rect.width / 2;
    const y = e.clientY - rect.top - rect.height / 2;
    btn.style.transform = \`translate(\${x * 0.3}px, \${y * 0.3}px)\`;
  });
  btn.addEventListener('mouseleave', () => {
    btn.style.transform = 'translate(0, 0)';
  });
});`,
      floatAnimation: `@keyframes float {
  0%, 100% { transform: translateY(0) rotate(0deg); }
  25% { transform: translateY(-6px) rotate(0.5deg); }
  75% { transform: translateY(-3px) rotate(-0.5deg); }
}
.float { animation: float 6s ease-in-out infinite; }`,
    },
    styleKeywords: [
      'glassmorphism', 'neumorphism', 'gradient-text', 'glow-effect',
      'noise-texture', 'grain-overlay', 'parallax', 'magnetic-button',
      'staggered-animation', 'scroll-trigger', 'reveal-animation',
      'organic-shapes', 'blob-shapes', 'asymmetric-layout',
      'custom-cursor', 'hover-lift', 'micro-interactions',
    ],
    checklists: {
      humanDesign: [
        'Noise/grain texture overlay (opacity 0.02-0.05)',
        'Slight asymmetry in layouts',
        'Organic shapes (blobs vs perfect circles)',
        'Hand-drawn accents where appropriate',
        'Staggered animations (not simultaneous)',
        'Overshoot easing (back.out, elastic.out)',
        'Idle/breathing animations on hero elements',
        'Magnetic buttons or custom cursor',
        'Hover states with slight rotation',
        'Specific numbers (not rounded)',
        'First-person voice where appropriate',
        'Real testimonials with personality',
      ],
      avoidAIPhrases: [
        'Industry-leading solutions',
        'Cutting-edge technology',
        'Seamless experience',
        'World-class service',
        'Next-generation platform',
        'Revolutionary approach',
        'Best-in-class',
        'Synergy',
        'Leverage',
        'Holistic',
      ],
      awwwardsChecklist: [
        'Hero makes immediate impression (3D/video/bold typography)',
        'Custom cursor or hover effects',
        'Smooth page transitions',
        'Consistent micro-interactions',
        'Display font for headlines',
        'Proper scale with clamp() for responsive',
        'Letter-spacing on uppercase labels',
        'Generous whitespace (8pt grid)',
        'Consistent section padding (80-120px)',
        'Limited palette (2-3 colors max)',
        'Strong contrast on CTAs',
        'Scroll-triggered reveals',
        '<3s load time',
        'Mobile-first responsive',
        'Accessibility (contrast, focus states)',
      ],
    },
  },

  'design-landing-page': {
    id: 'skill_landing_page',
    name: 'design-landing-page',
    category: 'design',
    version: 1,
    content: '# Design Landing Page Skill\n\nCreate high-converting landing pages following 2025 best practices.',
    priority: 8,
    is_active: 1,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
    promptTemplates: {
      heroSection: `<section class="relative min-h-screen flex items-center">
  <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24">
    <div class="grid lg:grid-cols-2 gap-12 items-center">
      <div class="space-y-8">
        <!-- Social proof badge -->
        <div class="inline-flex items-center gap-2 bg-white/10 rounded-full px-4 py-2 text-sm">
          <span class="flex">⭐⭐⭐⭐⭐</span>
          <span>Loved by 10,000+ users</span>
        </div>
        <!-- Headline -->
        <h1 class="text-5xl lg:text-6xl font-bold leading-tight">
          [Value Proposition]
        </h1>
        <!-- Subheadline -->
        <p class="text-xl max-w-lg">[Benefit statement - max 25 words]</p>
        <!-- CTAs -->
        <div class="flex flex-wrap gap-4">
          <button class="px-8 py-4 bg-primary text-white font-semibold rounded-lg">
            [Primary CTA]
          </button>
          <button class="px-8 py-4 bg-white/10 text-white font-semibold rounded-lg">
            [Secondary CTA]
          </button>
        </div>
        <!-- Trust indicators -->
        <div class="flex items-center gap-6 text-sm">
          <span>✓ No credit card required</span>
          <span>✓ 14-day free trial</span>
        </div>
      </div>
      <div class="relative">
        <img src="[hero-image]" alt="[alt-text]" class="rounded-xl shadow-2xl" />
      </div>
    </div>
  </div>
</section>`,
      featureCard: `<div class="p-6 bg-white rounded-2xl shadow-sm hover:shadow-md transition-shadow">
  <div class="w-12 h-12 flex items-center justify-center rounded-lg bg-primary/10 text-primary mb-4">
    <!-- Icon -->
  </div>
  <h3 class="text-xl font-semibold mb-2">[Feature Title]</h3>
  <p class="text-gray-600">[Benefit-focused description]</p>
</div>`,
      testimonialCard: `<blockquote class="p-6 bg-gray-50 rounded-2xl">
  <div class="flex items-center gap-1 text-yellow-400 mb-4">★★★★★</div>
  <p class="text-gray-700 mb-4">"[Specific testimonial with measurable result...]"</p>
  <footer class="flex items-center gap-3">
    <img src="" alt="" class="w-10 h-10 rounded-full object-cover">
    <div>
      <cite class="font-medium not-italic">[Name]</cite>
      <p class="text-sm text-gray-500">[Title, Company]</p>
    </div>
  </footer>
</blockquote>`,
    },
    styleKeywords: [
      'above-the-fold', 'conversion-optimized', 'social-proof',
      'trust-signals', 'risk-reversal', 'value-proposition',
      'F-pattern', 'Z-pattern', 'hero-section', 'logo-cloud',
      'feature-grid', 'testimonial-slider', 'pricing-table',
      'FAQ-accordion', 'final-CTA', 'sticky-header',
    ],
    checklists: {
      conversion: [
        'Single, clear CTA above the fold',
        'Value proposition in headline (not feature)',
        'Social proof visible immediately',
        'Mobile-first responsive design',
        'Page loads in <3 seconds',
        'Trust indicators near CTAs',
        'Video/demo available',
      ],
      pageStructure: [
        'Hero - Value prop, CTA, social proof',
        'Logos - Client/media logos (credibility)',
        'Problem - Pain points you solve',
        'Solution - How you solve it (features)',
        'Social Proof - Testimonials, reviews',
        'How It Works - 3-step process',
        'Pricing - Clear pricing tiers',
        'FAQ - Common objections addressed',
        'Final CTA - Last conversion opportunity',
        'Footer - Links, legal, contact',
      ],
    },
  },

  'website-redesign-complete': {
    id: 'skill_redesign_complete',
    name: 'website-redesign-complete',
    category: 'validation',
    version: 1,
    content: '# Website Redesign - Complete & Validated\n\nNever redesign just the homepage. Always audit, enhance, and validate ALL pages.',
    priority: 9,
    is_active: 1,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
    promptTemplates: {},
    styleKeywords: [],
    checklists: {
      htmlValidation: [
        'DOCTYPE present',
        'Valid HTML structure (html, head, body)',
        'Semantic HTML (header, nav, main, section, footer)',
        'All images have alt text',
        'All form inputs have labels',
        'Heading hierarchy (h1 → h2 → h3)',
        'No duplicate IDs',
        'Valid meta tags',
      ],
      accessibility: [
        'Skip to content link',
        'Color contrast passes (4.5:1 minimum)',
        'Keyboard navigable',
        'Focus states visible',
        'ARIA labels where needed',
        'Screen reader tested',
      ],
      performance: [
        'Performance score > 90',
        'Accessibility score > 90',
        'Best Practices score > 90',
        'SEO score > 90',
        'First Contentful Paint < 1.8s',
        'Largest Contentful Paint < 2.5s',
        'Total page size < 2MB',
      ],
      mobile: [
        'No horizontal scroll',
        'Touch targets minimum 44x44px',
        'Text readable without zoom',
        'Forms usable on mobile',
        'Navigation works (hamburger menu)',
        'Images scale properly',
        'Videos responsive',
      ],
      content: [
        'No lorem ipsum anywhere',
        'No placeholder text',
        'No [brackets] or {curly braces} placeholders',
        'Spelling checked',
        'Grammar checked',
        'Contact info accurate',
        'All images load',
        'All links working',
      ],
      seo: [
        'Unique title tag per page',
        'Meta description (150-160 chars)',
        'Canonical URL set',
        'Open Graph tags',
        'robots.txt exists',
        'sitemap.xml exists',
      ],
    },
  },

  'video-media-handling': {
    id: 'skill_video_handling',
    name: 'video-media-handling',
    category: 'content',
    version: 1,
    content: '# Video & Media Handling Skill\n\nProperly handle YouTube, Vimeo, and HTML5 video embeds.',
    priority: 7,
    is_active: 1,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
    promptTemplates: {
      youtubeEmbed: `<div class="video-container" style="position: relative; width: 100%; padding-bottom: 56.25%; height: 0; overflow: hidden; border-radius: 12px; background: #000;">
  <iframe
    src="https://www.youtube-nocookie.com/embed/VIDEO_ID"
    title="Video title for accessibility"
    frameborder="0"
    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
    allowfullscreen
    loading="lazy"
    style="position: absolute; top: 0; left: 0; width: 100%; height: 100%; border: 0;"
  ></iframe>
</div>`,
      vimeoEmbed: `<div class="video-container" style="position: relative; width: 100%; padding-bottom: 56.25%; height: 0; overflow: hidden; border-radius: 12px;">
  <iframe
    src="https://player.vimeo.com/video/VIDEO_ID?dnt=1"
    title="Video title"
    frameborder="0"
    allow="autoplay; fullscreen; picture-in-picture"
    allowfullscreen
    loading="lazy"
    style="position: absolute; top: 0; left: 0; width: 100%; height: 100%; border: 0;"
  ></iframe>
</div>`,
      facadePattern: `<div class="video-facade" data-video-id="VIDEO_ID" style="position: relative; width: 100%; aspect-ratio: 16/9; border-radius: 12px; overflow: hidden; cursor: pointer; background: #000;">
  <img src="https://img.youtube.com/vi/VIDEO_ID/maxresdefault.jpg" alt="Video thumbnail" loading="lazy" style="width: 100%; height: 100%; object-fit: cover;">
  <button class="play-button" aria-label="Play video" style="position: absolute; top: 50%; left: 50%; transform: translate(-50%, -50%); background: none; border: none; cursor: pointer;">
    <svg viewBox="0 0 68 48" width="68" height="48">
      <path d="M66.52 7.74c-.78-2.93-2.49-5.41-5.42-6.19C55.79.13 34 0 34 0S12.21.13 6.9 1.55c-2.93.78-4.63 3.26-5.42 6.19C.06 13.05 0 24 0 24s.06 10.95 1.48 16.26c.78 2.93 2.49 5.41 5.42 6.19C12.21 47.87 34 48 34 48s21.79-.13 27.1-1.55c2.93-.78 4.64-3.26 5.42-6.19C67.94 34.95 68 24 68 24s-.06-10.95-1.48-16.26z" fill="#f00"/>
      <path d="M45 24L27 14v20" fill="#fff"/>
    </svg>
  </button>
</div>`,
    },
    styleKeywords: [
      'video-embed', 'youtube-nocookie', 'vimeo-dnt',
      'facade-pattern', 'lazy-load-video', 'responsive-video',
      'video-thumbnail', 'play-button', 'lightbox-video',
    ],
    checklists: {
      videoAccessibility: [
        'All videos have title attribute on iframes',
        'Captions/subtitles available',
        'Keyboard accessible play/pause controls',
        'Autoplay videos are muted',
        'Background videos have pause option',
        'Reduced motion users get static fallback',
        'Video thumbnails have alt text',
        'Play buttons have aria-label',
      ],
      videoPerformance: [
        'Use youtube-nocookie.com for privacy',
        'Use facade pattern for lazy loading',
        'Preconnect to video hosts',
        'Use loading="lazy" on iframes',
        'Disable video backgrounds on mobile',
        'Check for data saver mode',
      ],
    },
  },
};

/**
 * Get a bundled skill by name
 */
export function getBundledSkill(name: string): ParsedSkill | undefined {
  return BUNDLED_SKILLS[name];
}

/**
 * Get all bundled skills in a category
 */
export function getBundledSkillsByCategory(category: string): ParsedSkill[] {
  return Object.values(BUNDLED_SKILLS).filter(s => s.category === category);
}

/**
 * Check if a skill is bundled
 */
export function isSkillBundled(name: string): boolean {
  return name in BUNDLED_SKILLS;
}
