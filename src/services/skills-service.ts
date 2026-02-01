/**
 * Skills Service
 * Manages skill retrieval, caching, and usage tracking
 */

import {
  getSkillByName,
  getSkillsByCategory,
  getAllSkills,
  upsertSkill,
  trackSkillUsage,
  parseSkill,
  type Skill,
  type ParsedSkill,
} from '../db/skills-queries';

// Import bundled skills for zero-latency access (generated at build time)
import { BUNDLED_SKILLS } from '../skills/bundled';

export interface SkillContext {
  projectId?: string;
  businessType?: string;
  stylePreset?: string;
  imageMode?: string;
  purpose: 'image_gen' | 'html_gen' | 'validation' | 'content';
}

export interface SkillsServiceConfig {
  db: D1Database;
  cache?: KVNamespace;
  useBundled?: boolean;
}

export class SkillsService {
  private db: D1Database;
  private cache?: KVNamespace;
  private useBundled: boolean;
  private memoryCache: Map<string, { skill: ParsedSkill; timestamp: number }> = new Map();
  private readonly CACHE_TTL = 5 * 60 * 1000; // 5 minutes

  constructor(config: SkillsServiceConfig) {
    this.db = config.db;
    this.cache = config.cache;
    this.useBundled = config.useBundled ?? true;
  }

  /**
   * Get a skill by name with caching
   */
  async getSkill(name: string): Promise<ParsedSkill | null> {
    // Check memory cache first
    const cached = this.memoryCache.get(name);
    if (cached && Date.now() - cached.timestamp < this.CACHE_TTL) {
      return cached.skill;
    }

    // Try bundled skills for zero latency
    if (this.useBundled && BUNDLED_SKILLS[name]) {
      const skill = BUNDLED_SKILLS[name];
      this.memoryCache.set(name, { skill, timestamp: Date.now() });
      return skill;
    }

    // Try KV cache
    if (this.cache) {
      const cachedJson = await this.cache.get(`skill:${name}`);
      if (cachedJson) {
        const skill = JSON.parse(cachedJson) as ParsedSkill;
        this.memoryCache.set(name, { skill, timestamp: Date.now() });
        return skill;
      }
    }

    // Fetch from database
    const dbSkill = await getSkillByName(this.db, name);
    if (!dbSkill) return null;

    const parsed = parseSkill(dbSkill);

    // Cache the result
    this.memoryCache.set(name, { skill: parsed, timestamp: Date.now() });
    if (this.cache) {
      await this.cache.put(`skill:${name}`, JSON.stringify(parsed), { expirationTtl: 300 });
    }

    return parsed;
  }

  /**
   * Get all skills in a category
   */
  async getSkillsByCategory(category: string): Promise<ParsedSkill[]> {
    // For bundled skills
    if (this.useBundled) {
      const bundled = Object.values(BUNDLED_SKILLS).filter(s => s.category === category);
      if (bundled.length > 0) return bundled;
    }

    const skills = await getSkillsByCategory(this.db, category);
    return skills.map(parseSkill);
  }

  /**
   * Get all active skills
   */
  async getAllSkills(): Promise<ParsedSkill[]> {
    if (this.useBundled) {
      return Object.values(BUNDLED_SKILLS);
    }

    const skills = await getAllSkills(this.db);
    return skills.map(parseSkill);
  }

  /**
   * Get relevant skills based on context
   */
  async getRelevantSkills(context: SkillContext): Promise<ParsedSkill[]> {
    const relevantSkills: ParsedSkill[] = [];

    // Always include skills based on purpose
    const purposeToSkills: Record<string, string[]> = {
      image_gen: ['nanobanana-pro'],
      html_gen: ['premium-web-design', 'design-landing-page'],
      validation: ['website-redesign-complete'],
      content: ['video-media-handling', 'design-landing-page'],
    };

    const skillNames = purposeToSkills[context.purpose] || [];

    for (const name of skillNames) {
      const skill = await this.getSkill(name);
      if (skill) {
        relevantSkills.push(skill);
      }
    }

    // Add style-specific skills
    if (context.stylePreset === 'tech' || context.stylePreset === 'bold') {
      const premiumSkill = await this.getSkill('premium-web-design');
      if (premiumSkill && !relevantSkills.find(s => s.name === 'premium-web-design')) {
        relevantSkills.push(premiumSkill);
      }
    }

    return relevantSkills;
  }

  /**
   * Get prompt templates from a skill
   */
  async getPromptTemplates(skillName: string): Promise<Record<string, string>> {
    const skill = await this.getSkill(skillName);
    return skill?.promptTemplates || {};
  }

  /**
   * Get style keywords from a skill
   */
  async getStyleKeywords(skillName: string): Promise<string[]> {
    const skill = await this.getSkill(skillName);
    return skill?.styleKeywords || [];
  }

  /**
   * Get checklists from a skill
   */
  async getChecklists(skillName: string): Promise<Record<string, string[]>> {
    const skill = await this.getSkill(skillName);
    return skill?.checklists || {};
  }

  /**
   * Upsert a skill (insert or update)
   */
  async upsertSkill(skill: {
    id?: string;
    name: string;
    category: string;
    content: string;
    promptTemplates?: Record<string, string>;
    styleKeywords?: string[];
    checklists?: Record<string, string[]>;
    priority?: number;
  }): Promise<ParsedSkill | null> {
    const dbSkill = await upsertSkill(this.db, {
      id: skill.id,
      name: skill.name,
      category: skill.category,
      content: skill.content,
      prompt_templates: skill.promptTemplates ? JSON.stringify(skill.promptTemplates) : undefined,
      style_keywords: skill.styleKeywords ? JSON.stringify(skill.styleKeywords) : undefined,
      checklists: skill.checklists ? JSON.stringify(skill.checklists) : undefined,
      priority: skill.priority,
    });

    if (!dbSkill) return null;

    // Invalidate cache
    this.memoryCache.delete(skill.name);
    if (this.cache) {
      await this.cache.delete(`skill:${skill.name}`);
    }

    return parseSkill(dbSkill);
  }

  /**
   * Track skill usage for analytics
   */
  async trackUsage(
    projectId: string,
    skillId: string,
    context: SkillContext['purpose'],
    skillVersion?: number
  ): Promise<void> {
    try {
      await trackSkillUsage(this.db, projectId, skillId, context, skillVersion);
    } catch (e) {
      console.warn('Failed to track skill usage:', e);
    }
  }

  /**
   * Invalidate all caches
   */
  invalidateCache(): void {
    this.memoryCache.clear();
  }

  /**
   * Get skill content for prompt injection
   */
  async getSkillContentForPrompt(
    skillName: string,
    section?: string
  ): Promise<string | null> {
    const skill = await this.getSkill(skillName);
    if (!skill) return null;

    // If section specified, try to extract that section from content
    if (section) {
      const sectionRegex = new RegExp(
        `## ${section}[\\s\\S]*?(?=## |$)`,
        'i'
      );
      const match = skill.content.match(sectionRegex);
      if (match) {
        return match[0].trim();
      }
    }

    return skill.content;
  }

  /**
   * Get image generation config from nanobanana skill
   */
  async getImageGenerationConfig(): Promise<{
    promptTemplates: Record<string, string>;
    styleKeywords: string[];
    aspectRatios: Record<string, string>;
  }> {
    const skill = await this.getSkill('nanobanana-pro');

    const defaultConfig = {
      promptTemplates: {},
      styleKeywords: [],
      aspectRatios: {
        hero: '16:9',
        product: '1:1',
        team: '3:4',
        about: '16:9',
        general: '1:1',
      },
    };

    if (!skill) return defaultConfig;

    return {
      promptTemplates: skill.promptTemplates,
      styleKeywords: skill.styleKeywords,
      aspectRatios: {
        ...defaultConfig.aspectRatios,
        ...(skill.checklists['aspectRatios'] ? {} : {}), // Future: parse aspect ratios from skill
      },
    };
  }

  /**
   * Get design patterns from premium-web-design skill
   */
  async getDesignPatterns(): Promise<{
    cssPatterns: Record<string, string>;
    animationPatterns: Record<string, string>;
    humanDesignChecklist: string[];
  }> {
    const skill = await this.getSkill('premium-web-design');

    const defaultPatterns = {
      cssPatterns: {},
      animationPatterns: {},
      humanDesignChecklist: [],
    };

    if (!skill) return defaultPatterns;

    return {
      cssPatterns: skill.promptTemplates,
      animationPatterns: {},
      humanDesignChecklist: skill.checklists['humanDesign'] || [],
    };
  }

  /**
   * Get validation checklists from website-redesign-complete skill
   */
  async getValidationChecklists(): Promise<Record<string, string[]>> {
    const skill = await this.getSkill('website-redesign-complete');
    return skill?.checklists || {};
  }
}

/**
 * Create a SkillsService instance
 */
export function createSkillsService(
  db: D1Database,
  cache?: KVNamespace
): SkillsService {
  return new SkillsService({ db, cache, useBundled: true });
}
