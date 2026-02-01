/**
 * Prompt Compiler Service
 * Compiles prompts with skill injection for enhanced output quality
 */

import { SkillsService, type SkillContext } from './skills-service';
import type { ParsedSkill } from '../db/skills-queries';

export interface ImagePromptContext {
  type: 'hero' | 'product' | 'team' | 'about' | 'general' | 'medical';
  businessName: string;
  businessType: string;
  description?: string;
  brandColors?: string[];
  stylePreset?: string;
  additionalContext?: string;
}

export interface DesignPromptContext {
  businessName: string;
  businessType: string;
  stylePreset: string;
  analysis: any; // AnalysisResult
  originalImages?: any[];
  whiteLabel?: boolean;
}

export class PromptCompiler {
  private skillsService: SkillsService;

  constructor(skillsService: SkillsService) {
    this.skillsService = skillsService;
  }

  /**
   * Compile an image generation prompt with skill injection
   */
  async compileImagePrompt(context: ImagePromptContext): Promise<string> {
    // Get nanobanana skill
    const skill = await this.skillsService.getSkill('nanobanana-pro');

    // Get base template for the image type
    const template = skill?.promptTemplates[context.type] || this.getDefaultImageTemplate(context.type);

    // Replace placeholders
    let prompt = template
      .replace(/\[Brand description\]/g, `${context.businessName} - ${context.businessType}`)
      .replace(/\[brand colors\]/g, context.brandColors?.join(' and ') || 'professional colors')
      .replace(/\[product\/service\]/g, context.businessType)
      .replace(/\[Product name\]/g, context.businessName)
      .replace(/\[person description\]/g, 'professional team member')
      .replace(/\[key feature\]/g, 'main offering')
      .replace(/\[Diagram type\]/g, 'detailed illustration')
      .replace(/\[anatomical structure\/process\]/g, context.description || context.businessType);

    // Add style keywords
    const styleKeywords = skill?.styleKeywords || [];
    const relevantKeywords = this.selectRelevantKeywords(styleKeywords, context);

    if (relevantKeywords.length > 0) {
      prompt += `, ${relevantKeywords.join(', ')}`;
    }

    // Add business-specific enhancements
    prompt = this.enhancePromptForBusiness(prompt, context.businessType);

    // Add quality keywords
    prompt += ', high quality, professional, publication-ready';

    return prompt;
  }

  /**
   * Compile a design/HTML generation prompt with skill injection
   */
  async compileDesignPrompt(context: DesignPromptContext): Promise<string> {
    // Get relevant skills
    const premiumSkill = await this.skillsService.getSkill('premium-web-design');
    const landingSkill = await this.skillsService.getSkill('design-landing-page');

    const sections: string[] = [];

    // Add human design guidelines
    if (premiumSkill) {
      sections.push(this.compileHumanDesignSection(premiumSkill));
    }

    // Add CSS patterns
    if (premiumSkill) {
      sections.push(this.compileCSSPatternsSection(premiumSkill, context.stylePreset));
    }

    // Add landing page structure
    if (landingSkill) {
      sections.push(this.compileLandingPageSection(landingSkill));
    }

    // Add conversion checklist
    sections.push(this.compileConversionSection(landingSkill));

    return sections.join('\n\n---\n\n');
  }

  /**
   * Get CSS patterns for a style preset
   */
  async getCSSPatterns(stylePreset: string): Promise<string> {
    const skill = await this.skillsService.getSkill('premium-web-design');
    if (!skill) return '';

    const patterns: string[] = [];

    // Always include noise texture for human feel
    if (skill.promptTemplates.noiseTexture) {
      patterns.push('/* Noise texture for organic feel */');
      patterns.push(skill.promptTemplates.noiseTexture);
    }

    // Add style-specific patterns
    if (stylePreset === 'tech' || stylePreset === 'bold') {
      if (skill.promptTemplates.glowEffect) {
        patterns.push('/* Glow effect */');
        patterns.push(skill.promptTemplates.glowEffect);
      }
    }

    if (stylePreset === 'modern' || stylePreset === 'tech') {
      if (skill.promptTemplates.glassmorphism) {
        patterns.push('/* Glassmorphism */');
        patterns.push(skill.promptTemplates.glassmorphism);
      }
    }

    if (skill.promptTemplates.liftHover) {
      patterns.push('/* Lift on hover */');
      patterns.push(skill.promptTemplates.liftHover);
    }

    if (skill.promptTemplates.floatAnimation) {
      patterns.push('/* Float animation */');
      patterns.push(skill.promptTemplates.floatAnimation);
    }

    return patterns.join('\n\n');
  }

  /**
   * Get animation scripts
   */
  async getAnimationScripts(stylePreset: string): Promise<string> {
    const skill = await this.skillsService.getSkill('premium-web-design');
    if (!skill) return '';

    const scripts: string[] = [];

    // Magnetic buttons for premium feel
    if (skill.promptTemplates.magneticButton) {
      scripts.push('// Magnetic button effect');
      scripts.push(skill.promptTemplates.magneticButton);
    }

    return scripts.join('\n\n');
  }

  /**
   * Get human design checklist
   */
  async getHumanDesignChecklist(): Promise<string[]> {
    const skill = await this.skillsService.getSkill('premium-web-design');
    return skill?.checklists.humanDesign || [];
  }

  /**
   * Get phrases to avoid (AI-sounding)
   */
  async getAvoidPhrases(): Promise<string[]> {
    const skill = await this.skillsService.getSkill('premium-web-design');
    return skill?.checklists.avoidAIPhrases || [];
  }

  /**
   * Get video embed template
   */
  async getVideoEmbedTemplate(platform: 'youtube' | 'vimeo'): Promise<string> {
    const skill = await this.skillsService.getSkill('video-media-handling');
    if (!skill) return '';

    if (platform === 'youtube') {
      return skill.promptTemplates.youtubeEmbed || '';
    } else if (platform === 'vimeo') {
      return skill.promptTemplates.vimeoEmbed || '';
    }

    return '';
  }

  /**
   * Get validation checklists
   */
  async getValidationChecklists(): Promise<Record<string, string[]>> {
    const skill = await this.skillsService.getSkill('website-redesign-complete');
    return skill?.checklists || {};
  }

  // Private helper methods

  private getDefaultImageTemplate(type: string): string {
    const templates: Record<string, string> = {
      hero: `Professional hero image for [Brand description] website,
modern web design aesthetic, clean composition,
negative space for text overlay, [brand colors],
professional photography style, 16:9 aspect ratio`,
      product: `Professional product photography for [Product name],
ecommerce-ready, white background,
studio lighting with soft shadows,
clean professional style, 1:1 aspect ratio`,
      team: `Professional headshot style,
[person description], warm and approachable expression,
neutral background with subtle gradient,
soft studio lighting, 3:4 aspect ratio`,
      about: `Modern office interior or workspace,
clean design, natural light, professional atmosphere,
high quality, 16:9 aspect ratio`,
      general: `Professional business image,
clean composition, modern aesthetic,
high quality, 1:1 aspect ratio`,
      medical: `Medical illustration,
professional scientific diagram,
clear labels, white background,
publication-ready quality`,
    };

    return templates[type] || templates.general;
  }

  private selectRelevantKeywords(keywords: string[], context: ImagePromptContext): string[] {
    const selected: string[] = [];

    // Select based on image type
    const typeKeywords: Record<string, string[]> = {
      hero: ['cinematic', 'dramatic spotlight', 'hero-shot'],
      product: ['ecommerce-ready', 'studio lighting', 'product shoot'],
      team: ['portrait', 'fashion editorial', 'soft shadows'],
      about: ['natural daylight', 'professional', 'documentary'],
      medical: ['scientific', 'publication-ready', 'high quality'],
    };

    const forType = typeKeywords[context.type] || [];
    selected.push(...forType.filter(k => keywords.includes(k)));

    // Add style-based keywords
    if (context.stylePreset === 'tech') {
      selected.push(...['futuristic', 'neon glow'].filter(k => keywords.includes(k)));
    } else if (context.stylePreset === 'luxury') {
      selected.push(...['luxury', 'elegant'].filter(k => keywords.includes(k)));
    } else if (context.stylePreset === 'minimalist') {
      selected.push(...['minimalist', 'clean'].filter(k => keywords.includes(k)));
    }

    return selected.slice(0, 5); // Limit to 5 keywords
  }

  private enhancePromptForBusiness(prompt: string, businessType: string): string {
    const enhancements: Record<string, string> = {
      medical: ', healthcare environment, sterile, professional medical setting',
      dental: ', modern dental office, clean white aesthetic, friendly atmosphere',
      restaurant: ', appetizing food photography, warm ambient lighting, inviting atmosphere',
      tech: ', futuristic tech aesthetic, digital elements, innovative vibe',
      retail: ', retail environment, product display, shopping atmosphere',
      legal: ', professional office setting, authoritative, trustworthy',
    };

    return prompt + (enhancements[businessType] || '');
  }

  private compileHumanDesignSection(skill: ParsedSkill): string {
    const checklist = skill.checklists.humanDesign || [];
    const avoidPhrases = skill.checklists.avoidAIPhrases || [];

    return `## HUMAN DESIGN REQUIREMENTS (Anti-AI Look)

Apply these techniques to avoid a generic, AI-generated appearance:

### Visual Authenticity Checklist:
${checklist.map(item => `- [ ] ${item}`).join('\n')}

### AVOID These AI-Sounding Phrases:
${avoidPhrases.map(phrase => `- ✗ "${phrase}"`).join('\n')}

### Use Instead:
- Specific numbers (e.g., "1,042,847 customers" not "1M+")
- First-person voice where appropriate
- Testimonials with personality and specific results
- Real contact information from the source`;
  }

  private compileCSSPatternsSection(skill: ParsedSkill, stylePreset: string): string {
    const patterns: string[] = [];

    patterns.push('## PREMIUM CSS PATTERNS\n\nInclude these CSS patterns for award-winning quality:\n');

    // Always include noise texture
    if (skill.promptTemplates.noiseTexture) {
      patterns.push('### Noise Texture (adds organic warmth)');
      patterns.push('```css');
      patterns.push(skill.promptTemplates.noiseTexture);
      patterns.push('```');
    }

    // Style-specific patterns
    if (stylePreset === 'tech' || stylePreset === 'modern') {
      if (skill.promptTemplates.glassmorphism) {
        patterns.push('### Glassmorphism');
        patterns.push('```css');
        patterns.push(skill.promptTemplates.glassmorphism);
        patterns.push('```');
      }
    }

    if (stylePreset === 'tech' || stylePreset === 'bold') {
      if (skill.promptTemplates.glowEffect) {
        patterns.push('### Glow Effect');
        patterns.push('```css');
        patterns.push(skill.promptTemplates.glowEffect);
        patterns.push('```');
      }
    }

    // Always include lift hover
    if (skill.promptTemplates.liftHover) {
      patterns.push('### Hover Lift Effect');
      patterns.push('```css');
      patterns.push(skill.promptTemplates.liftHover);
      patterns.push('```');
    }

    return patterns.join('\n');
  }

  private compileLandingPageSection(skill: ParsedSkill | null): string {
    if (!skill) return '';

    const pageStructure = skill.checklists.pageStructure || [];

    return `## PAGE STRUCTURE (Conversion-Optimized)

Follow this section sequence for maximum conversion:

${pageStructure.map((item, i) => `${i + 1}. ${item}`).join('\n')}`;
  }

  private compileConversionSection(skill: ParsedSkill | null): string {
    const checklist = skill?.checklists.conversion || [
      'Single, clear CTA above the fold',
      'Value proposition in headline',
      'Social proof visible immediately',
      'Mobile-first responsive design',
      'Page loads in <3 seconds',
      'Trust indicators near CTAs',
    ];

    return `## CONVERSION CHECKLIST

Ensure these elements are present:

${checklist.map(item => `- [ ] ${item}`).join('\n')}`;
  }
}

/**
 * Create a PromptCompiler instance
 */
export function createPromptCompiler(skillsService: SkillsService): PromptCompiler {
  return new PromptCompiler(skillsService);
}
