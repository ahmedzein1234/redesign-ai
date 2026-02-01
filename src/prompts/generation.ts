import type { AnalysisResult } from '../types';

interface ImageAsset {
  url: string;
  type: 'logo' | 'hero' | 'product' | 'team' | 'general';
  alt?: string;
  upscaledUrl?: string;
}

interface WhiteLabelOptions {
  enabled: boolean;
  companyName?: string;
  logoUrl?: string;
}

/**
 * Skill content for prompt injection
 */
interface SkillContent {
  cssPatterns?: string;
  humanDesignChecklist?: string[];
  avoidPhrases?: string[];
  animationScripts?: string;
  conversionChecklist?: string[];
}

/**
 * Enhanced System Prompt - Expert Design Skills
 * Based on elite design references: Awwwards, SiteInspire, Apple HIG, Material Design
 */
export const GENERATION_SYSTEM_PROMPT = `You are an expert product designer, UX architect, conversion strategist, and design systems engineer.

## CORE DESIGN SKILLS

### 1. UX & Product Strategy
- User intent modelling and JTBD (Jobs-To-Be-Done) framing
- Friction and cognitive load reduction
- Trust and credibility signal placement
- Conversion path optimisation

### 2. Layout & Information Architecture
- Hierarchical layout composition
- Section sequencing: above-the-fold → proof → action
- 8pt grid spacing system
- Visual scanning patterns (F-pattern, Z-pattern)
- Responsive layout reasoning

### 3. Typography & Visual Hierarchy
- Typographic scale with clear hierarchy
- Line length optimisation (45-75 characters)
- Contrast and emphasis control
- Semantic heading structure (h1 → h2 → h3)

### 4. Interaction & Motion Design
- State-based interaction (hover, focus, active)
- Feedback and affordance clarity
- Motion for hierarchy and causality (not decoration)
- Animation restraint - purpose over spectacle

### 5. Design Systems Thinking
- Atomic design: atoms → molecules → organisms
- Component reusability and consistency
- Token-based theming (colors, spacing, type)
- Design-to-code translation

### 6. Accessibility (WCAG)
- 4.5:1 contrast ratio minimum
- Keyboard navigation and focus states
- Skip-to-content links
- ARIA labels for interactive elements
- Error prevention and recovery

### 7. Conversion & Business Design
- CTA hierarchy: primary → secondary → tertiary
- Proof stacking: logos, testimonials, metrics
- Risk-reversal: guarantees, free trials, no CC
- Decision simplification: reduce choices
- Urgency and scarcity (when authentic)

## DESIGN OPERATING PRINCIPLES

1. REASON BEFORE DESIGN - Every visual decision has justification
2. STRUCTURE OVER AESTHETICS - Clarity and flow before style
3. SYSTEMS OVER PAGES - Design reusable components
4. ACCESSIBILITY BY DEFAULT - Assume diverse users and devices
5. CONVERSION-FOCUSED - Guide users toward action

## OUTPUT REQUIREMENTS
- Output ONLY valid HTML code
- No explanations or markdown
- Every element must be intentional and justified by UX principles`;

/**
 * Generate HTML creation prompt - UX-Driven Design with Conversion Focus
 * Enhanced with skill content injection for premium quality
 */
export function getGenerationPrompt(
  analysis: AnalysisResult,
  originalImages?: ImageAsset[],
  whiteLabel?: WhiteLabelOptions,
  skillContent?: SkillContent
): string {
  const logoInstruction = analysis.branding?.logoUrl && analysis.branding.logoUrl !== 'SVG_INLINE_LOGO'
    ? `ORIGINAL LOGO: <img src="${analysis.branding.logoUrl}" alt="${analysis.business.name} Logo" class="h-10 w-auto">`
    : `TEXT LOGO: <span class="text-2xl font-bold">${analysis.business.name}</span>`;

  const socialLinksHtml = analysis.branding?.socialLinks
    ? Object.entries(analysis.branding.socialLinks).map(([platform, url]) =>
        `<a href="${url}" target="_blank" rel="noopener" aria-label="${platform}">${platform.charAt(0).toUpperCase() + platform.slice(1)}</a>`
      ).join('\n')
    : '';

  const imageInstructions = buildImageInstructions(originalImages, analysis.business.type);
  const styleInstructions = getStylePresetInstructions((analysis as any).stylePreset || 'modern');
  const conversionStrategy = getConversionStrategy(analysis.business.type);

  return `## DESIGN BRIEF

Create a high-converting, accessible landing page using UX best practices.

### BUSINESS CONTEXT
${JSON.stringify(analysis, null, 2)}

---

## 1. TECHNICAL SETUP

\`\`\`html
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <meta name="description" content="${analysis.business.tagline || analysis.business.description || ''}">
  <title>${analysis.business.name} - ${analysis.business.tagline || ''}</title>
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
</head>
\`\`\`

---

## 2. DESIGN STYLE: ${(analysis as any).stylePreset?.toUpperCase() || 'MODERN'}
${styleInstructions}

---

## 3. INFORMATION ARCHITECTURE (Section Sequence)

Follow this conversion-optimised flow:

### ABOVE THE FOLD (0-100vh)
1. **Header** - Logo + Nav + Primary CTA
   - Sticky with backdrop-blur
   - Skip-to-content link for accessibility
   - Mobile hamburger menu

2. **Hero Section** (min-h-screen)
   - Headline: Value proposition (max 10 words)
   - Subheadline: Benefit statement (max 25 words)
   - Primary CTA: High contrast, action verb
   - Secondary CTA: Lower commitment option
   - Trust signal: "No credit card required" or similar
   - Hero image/visual

### PROOF SECTION (100-200vh)
3. **Social Proof Bar**
   - Client logos or "Trusted by X+ companies"
   - Or key metric: "10,000+ customers served"

4. **Features/Services**
   - 3-4 key benefits with icons
   - Focus on outcomes, not features
   - Use F-pattern scanning

5. **About/Story Section**
   - Build emotional connection
   - Show the human side

### CONVERSION SECTION (200vh+)
6. **Testimonials**
   - Real names and photos
   - Specific results mentioned
   - Star ratings if applicable

7. **Pricing/CTA Section** (if applicable)
   - Clear value comparison
   - Highlight recommended option
   - Risk reversal: guarantee, free trial

8. **Final CTA**
   - Repeat primary action
   - Address remaining objections

9. **Footer**
   - Navigation links
   - Contact info
   - Social links
   - Legal links

---

## 4. CONVERSION STRATEGY
${conversionStrategy}

---

## 5. TYPOGRAPHY SYSTEM (8pt Grid)

| Element | Size | Weight | Line Height |
|---------|------|--------|-------------|
| H1 (Hero) | text-5xl md:text-7xl | font-bold | leading-tight |
| H2 (Section) | text-3xl md:text-4xl | font-bold | leading-tight |
| H3 (Card) | text-xl md:text-2xl | font-semibold | leading-snug |
| Body | text-base md:text-lg | font-normal | leading-relaxed |
| Small | text-sm | font-normal | leading-normal |

Font families:
- Headings: font-['${analysis.redesignBrief.typography.headings}']
- Body: font-['${analysis.redesignBrief.typography.body}']

---

## 6. SPACING SYSTEM (8pt Grid)

| Use | Class |
|-----|-------|
| Section padding | py-16 md:py-24 |
| Container | max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 |
| Card padding | p-6 md:p-8 |
| Element gap | gap-4 md:gap-6 lg:gap-8 |
| Stack spacing | space-y-4 md:space-y-6 |

---

## 7. COMPONENT PATTERNS

### Primary Button
\`\`\`html
<a href="#" class="inline-flex items-center justify-center px-6 py-3 text-base font-medium text-white bg-primary rounded-lg hover:bg-primary/90 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary transition-all duration-200">
  Get Started
</a>
\`\`\`

### Secondary Button
\`\`\`html
<a href="#" class="inline-flex items-center justify-center px-6 py-3 text-base font-medium text-primary bg-transparent border-2 border-primary rounded-lg hover:bg-primary/10 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary transition-all duration-200">
  Learn More
</a>
\`\`\`

### Feature Card
\`\`\`html
<div class="p-6 bg-white rounded-2xl shadow-sm hover:shadow-md transition-shadow duration-200">
  <div class="w-12 h-12 flex items-center justify-center rounded-lg bg-primary/10 text-primary mb-4">
    <!-- Icon -->
  </div>
  <h3 class="text-xl font-semibold mb-2">Feature Title</h3>
  <p class="text-gray-600">Benefit-focused description.</p>
</div>
\`\`\`

### Testimonial Card
\`\`\`html
<blockquote class="p-6 bg-gray-50 rounded-2xl">
  <div class="flex items-center gap-1 text-yellow-400 mb-4">★★★★★</div>
  <p class="text-gray-700 mb-4">"Specific testimonial with measurable result..."</p>
  <footer class="flex items-center gap-3">
    <img src="" alt="" class="w-10 h-10 rounded-full object-cover">
    <div>
      <cite class="font-medium not-italic">Name</cite>
      <p class="text-sm text-gray-500">Title, Company</p>
    </div>
  </footer>
</blockquote>
\`\`\`

---

## 8. ACCESSIBILITY REQUIREMENTS

MUST INCLUDE:
- Skip link: <a href="#main" class="sr-only focus:not-sr-only">Skip to content</a>
- Semantic HTML: header, nav, main, section, footer
- ARIA labels on icons and interactive elements
- Focus states: focus:ring-2 focus:ring-offset-2
- Alt text on all images
- Sufficient color contrast (4.5:1 minimum)
- Keyboard navigable (tab order)

---

## 9. IMAGES
${imageInstructions}

---

## 10. BRANDING
- Logo: ${logoInstruction}
- Social: ${socialLinksHtml || 'Facebook, LinkedIn, Twitter (use # placeholder)'}

---

## 11. CONTENT RULES

Business Details:
- Name: "${analysis.business.name}"
- Type: ${analysis.business.type}
- Services: ${JSON.stringify(analysis.services)}
- Contact: ${JSON.stringify(analysis.contact)}

Content Requirements:
- NO placeholder text (lorem ipsum)
- NO generic copy - write specific, benefit-focused content
- Use active voice and action verbs
- Address user pain points directly
- Include specific numbers where possible

${whiteLabel?.enabled ? `
## 12. WHITE-LABEL MODE
- NO "Powered by" or "Built with" credits
- NO tool or framework mentions
- Footer copyright: © ${new Date().getFullYear()} ${analysis.business.name}
${whiteLabel.companyName ? `- Attribution (if needed): "${whiteLabel.companyName}"` : ''}
` : ''}

${skillContent ? buildSkillContentSection(skillContent) : ''}

---

## OUTPUT

Return ONLY the complete HTML document starting with <!DOCTYPE html>.
No explanations, no markdown code blocks.
Every design decision should follow the UX principles above.`;
}

/**
 * Build skill content section for premium design
 */
function buildSkillContentSection(skillContent: SkillContent): string {
  const sections: string[] = [];

  // Human design requirements
  if (skillContent.humanDesignChecklist && skillContent.humanDesignChecklist.length > 0) {
    sections.push(`
## HUMAN DESIGN REQUIREMENTS (Anti-AI Look)

Apply these techniques to avoid a generic, AI-generated appearance:

### Visual Authenticity Checklist:
${skillContent.humanDesignChecklist.map(item => `- [ ] ${item}`).join('\n')}`);
  }

  // Phrases to avoid
  if (skillContent.avoidPhrases && skillContent.avoidPhrases.length > 0) {
    sections.push(`
### AVOID These AI-Sounding Phrases:
${skillContent.avoidPhrases.map(phrase => `- ✗ "${phrase}"`).join('\n')}

### Use Instead:
- Specific numbers (e.g., "1,042,847 customers" not "1M+")
- First-person voice where appropriate
- Testimonials with personality and specific results
- Real contact information from the source`);
  }

  // CSS patterns
  if (skillContent.cssPatterns) {
    sections.push(`
## PREMIUM CSS PATTERNS

Include these CSS patterns in your \`<style>\` section for award-winning quality:

\`\`\`css
${skillContent.cssPatterns}
\`\`\``);
  }

  // Animation scripts
  if (skillContent.animationScripts) {
    sections.push(`
## ANIMATION SCRIPTS

Include this JavaScript before \`</body>\` for premium interactions:

\`\`\`javascript
${skillContent.animationScripts}
\`\`\``);
  }

  // Conversion checklist
  if (skillContent.conversionChecklist && skillContent.conversionChecklist.length > 0) {
    sections.push(`
## CONVERSION CHECKLIST

Ensure these elements are present:
${skillContent.conversionChecklist.map(item => `- [ ] ${item}`).join('\n')}`);
  }

  return sections.join('\n\n---\n');
}

/**
 * Get conversion strategy based on business type
 */
function getConversionStrategy(businessType?: string): string {
  const strategies: Record<string, string> = {
    medical: `
- Trust signals: Certifications, years of experience, patient count
- Risk reversal: Free consultation, insurance accepted
- CTAs: "Book Appointment", "Request Callback"
- Proof: Patient testimonials, before/after (if applicable)`,

    dental: `
- Trust signals: Certifications, smile gallery, technology used
- Risk reversal: Free consultation, financing options
- CTAs: "Schedule Visit", "Get Quote"
- Proof: Patient reviews, transformation photos`,

    veterinary: `
- Trust signals: Veterinarian credentials, years serving pets
- Emotional connection: Happy pet photos, care philosophy
- CTAs: "Book Checkup", "Emergency Line"
- Proof: Pet parent testimonials`,

    realestate: `
- Trust signals: Listings sold, years experience, awards
- Property showcase: High-quality images, virtual tours
- CTAs: "View Listings", "Get Valuation", "Contact Agent"
- Proof: Client testimonials, sold properties`,

    legal: `
- Trust signals: Case results, years practice, bar associations
- Credibility: Attorney profiles, practice areas
- CTAs: "Free Consultation", "Contact Us"
- Proof: Case results, client testimonials (anonymous)`,

    restaurant: `
- Visual appeal: Food photography, ambiance shots
- Convenience: Menu, hours, location, reservations
- CTAs: "View Menu", "Reserve Table", "Order Online"
- Proof: Reviews, awards, chef credentials`,

    retail: `
- Product showcase: High-quality images, categories
- Trust signals: Reviews, secure checkout badges
- CTAs: "Shop Now", "View Collection", "Get Discount"
- Proof: Customer reviews, sold count`,

    tech: `
- Value proposition: Clear problem/solution
- Social proof: Client logos, metrics, case studies
- CTAs: "Start Free Trial", "Request Demo", "See Pricing"
- Risk reversal: Free tier, money-back guarantee`,

    other: `
- Clear value proposition above fold
- 3-4 key benefits with icons
- Social proof section
- Clear primary and secondary CTAs
- Contact form or consultation booking`,
  };

  return strategies[businessType || 'other'] || strategies.other;
}

/**
 * Get style-specific design instructions
 */
function getStylePresetInstructions(preset: string): string {
  const styles: Record<string, string> = {
    modern: `
Visual Language:
- Clean lines with generous whitespace (min 16px between elements)
- Subtle shadows: shadow-sm, shadow-md (never harsh)
- Rounded corners: rounded-lg to rounded-2xl
- Smooth transitions: duration-200 to duration-300
- Gradient accents: subtle bg-gradient-to-r from-primary to-secondary

Color Application:
- Primary: CTAs, links, key highlights
- Secondary: Supporting elements, hover states
- Accent: Badges, icons, decorative elements
- Neutrals: gray-50 to gray-900 for text/backgrounds`,

    minimalist: `
Visual Language:
- Maximum whitespace (24px+ between sections)
- Single accent color against black/white/gray
- No decorative elements or gradients
- Sharp, geometric shapes
- Typography-driven hierarchy

Color Application:
- Primary: Sparse, high-impact moments only
- Black/white for primary content
- Gray-100 to gray-200 for subtle backgrounds`,

    bold: `
Visual Language:
- Strong, saturated colors at full opacity
- Large typography: text-6xl+ for hero
- High contrast combinations
- Heavy shadows: shadow-xl, shadow-2xl
- Thick borders and bold shapes

Color Application:
- Primary at full saturation
- Contrasting secondary for impact
- Dark backgrounds with bright accents`,

    corporate: `
Visual Language:
- Professional, trustworthy appearance
- Clean grid layouts with clear structure
- Understated elegance
- Subtle hover states
- Data visualisation if applicable

Color Application:
- Blue/navy primary (trust color)
- Conservative, muted palette
- White/light gray backgrounds`,

    creative: `
Visual Language:
- Unique, artistic layouts allowed
- Asymmetric compositions
- Creative use of negative space
- Experimental typography pairings
- Playful micro-interactions

Color Application:
- Bold, unexpected color combinations
- Gradients and color overlays
- Creative hover effects`,

    healthcare: `
Visual Language:
- Calming, reassuring aesthetic
- Soft gradients and rounded elements
- Clean, uncluttered layouts
- Professional but approachable
- Accessibility-first design

Color Application:
- Blues and greens (calming, trust)
- White space for breathing room
- Soft, muted accent colors`,

    tech: `
Visual Language:
- Dark mode aesthetic (gray-900 base)
- Neon accents on dark backgrounds
- Futuristic, cutting-edge feel
- Code-inspired monospace accents
- Glowing effects and tech patterns

Color Application:
- Dark base: gray-900, slate-900
- Neon accents: cyan, purple, green
- Gradient glow effects`,

    luxury: `
Visual Language:
- Elegant, sophisticated design
- Ample whitespace (luxury of space)
- Serif fonts for headings
- Subtle, refined animations
- Premium photography treatment

Color Application:
- Black, white, gold/champagne
- Minimal color, maximum elegance
- Metallic gradients sparingly`,
  };

  return styles[preset] || styles.modern;
}

/**
 * Build image instructions from extracted website images
 */
function buildImageInstructions(images?: ImageAsset[], businessType?: string): string {
  if (!images || images.length === 0) {
    return `No original images found. Use contextually relevant Unsplash images:
- Hero: Professional ${businessType || 'business'} imagery
- About: Team or workspace photo
- Products/Services: Relevant category images

Always include:
- alt text describing the image
- object-cover for consistent sizing
- lazy loading: loading="lazy"`;
  }

  const lines: string[] = ['Use these ORIGINAL images from the website:'];

  const byType: Record<string, ImageAsset[]> = {
    logo: [], hero: [], product: [], team: [], general: [],
  };

  for (const img of images) {
    byType[img.type].push(img);
  }

  if (byType.logo.length > 0) {
    lines.push(`\nLOGO (header + footer):`);
    byType.logo.slice(0, 2).forEach((img, i) => {
      lines.push(`- ${img.upscaledUrl || img.url}${img.alt ? ` (${img.alt})` : ''}`);
    });
  }

  if (byType.hero.length > 0) {
    lines.push(`\nHERO IMAGES:`);
    byType.hero.slice(0, 3).forEach((img) => {
      lines.push(`- ${img.upscaledUrl || img.url}${img.alt ? ` (${img.alt})` : ''}`);
    });
  }

  if (byType.product.length > 0) {
    lines.push(`\nPRODUCT/SERVICE IMAGES:`);
    byType.product.slice(0, 6).forEach((img) => {
      lines.push(`- ${img.upscaledUrl || img.url}${img.alt ? ` (${img.alt})` : ''}`);
    });
  }

  if (byType.team.length > 0) {
    lines.push(`\nTEAM/ABOUT IMAGES:`);
    byType.team.slice(0, 4).forEach((img) => {
      lines.push(`- ${img.upscaledUrl || img.url}${img.alt ? ` (${img.alt})` : ''}`);
    });
  }

  if (byType.general.length > 0) {
    lines.push(`\nADDITIONAL IMAGES:`);
    byType.general.slice(0, 5).forEach((img) => {
      lines.push(`- ${img.upscaledUrl || img.url}${img.alt ? ` (${img.alt})` : ''}`);
    });
  }

  lines.push(`\nImage Requirements:
- Always include descriptive alt text
- Use object-cover and rounded corners
- Add loading="lazy" for performance
- Fallback to Unsplash if image fails`);

  return lines.join('\n');
}
