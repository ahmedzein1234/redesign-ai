#!/usr/bin/env ts-node
/**
 * Sync Skills Script
 *
 * Parses markdown skill files from the skills directory and:
 * 1. Generates src/skills/bundled.ts for zero-latency access
 * 2. Optionally uploads to D1 database
 *
 * Usage:
 *   npm run sync-skills
 *   npm run sync-skills -- --db  (also upload to D1)
 */

import * as fs from 'fs';
import * as path from 'path';

// Configuration
const SKILLS_DIR = process.env.SKILLS_DIR || 'C:\\Users\\amzei\\Documents\\claude shkills\\skills';
const OUTPUT_FILE = path.join(__dirname, '..', 'src', 'skills', 'bundled.ts');

// Skills to sync
const SKILL_FILES: Record<string, { file: string; category: string; priority: number }> = {
  'nanobanana-pro': { file: 'nanobanana-pro.md', category: 'image', priority: 10 },
  'premium-web-design': { file: 'premium-web-design.md', category: 'design', priority: 10 },
  'design-landing-page': { file: 'design-landing-page.md', category: 'design', priority: 8 },
  'website-redesign-complete': { file: 'website-redesign-complete.md', category: 'validation', priority: 9 },
  'video-media-handling': { file: 'video-media-handling.md', category: 'content', priority: 7 },
};

interface ParsedSkill {
  id: string;
  name: string;
  category: string;
  version: number;
  content: string;
  priority: number;
  is_active: number;
  promptTemplates: Record<string, string>;
  styleKeywords: string[];
  checklists: Record<string, string[]>;
}

/**
 * Parse a markdown skill file
 */
function parseSkillFile(name: string, content: string, config: { category: string; priority: number }): ParsedSkill {
  const skill: ParsedSkill = {
    id: `skill_${name.replace(/-/g, '_')}`,
    name,
    category: config.category,
    version: 1,
    content: content.substring(0, 5000), // Truncate for bundled version
    priority: config.priority,
    is_active: 1,
    promptTemplates: {},
    styleKeywords: [],
    checklists: {},
  };

  // Extract prompt templates from code blocks
  const codeBlockRegex = /```(?:html|css|javascript|js)?\n([\s\S]*?)```/g;
  let match;
  let templateIndex = 0;

  // Look for named sections with code blocks
  const sections = content.split(/^## /m);
  for (const section of sections) {
    const lines = section.split('\n');
    const sectionTitle = lines[0]?.toLowerCase() || '';

    // Extract templates from specific sections
    if (sectionTitle.includes('template') || sectionTitle.includes('pattern') || sectionTitle.includes('css')) {
      const codeBlocks = section.match(codeBlockRegex);
      if (codeBlocks) {
        for (const block of codeBlocks) {
          const code = block.replace(/```(?:html|css|javascript|js)?\n?/g, '').trim();
          const templateName = extractTemplateName(section, templateIndex);
          if (templateName && code) {
            skill.promptTemplates[templateName] = code;
            templateIndex++;
          }
        }
      }
    }

    // Extract checklists
    if (sectionTitle.includes('checklist') || sectionTitle.includes('validation') || sectionTitle.includes('requirement')) {
      const checklistItems = extractChecklistItems(section);
      if (checklistItems.length > 0) {
        const checklistName = sectionTitle.split('\n')[0]?.replace(/[^a-zA-Z]/g, '') || 'default';
        skill.checklists[checklistName] = checklistItems;
      }
    }
  }

  // Extract style keywords
  skill.styleKeywords = extractStyleKeywords(content);

  // Extract specific templates based on skill type
  if (name === 'nanobanana-pro') {
    skill.promptTemplates = extractNanoBananaTemplates(content);
    skill.checklists = extractNanoBananaChecklists(content);
  } else if (name === 'premium-web-design') {
    skill.promptTemplates = extractPremiumDesignTemplates(content);
    skill.checklists = extractPremiumDesignChecklists(content);
  } else if (name === 'design-landing-page') {
    skill.promptTemplates = extractLandingPageTemplates(content);
    skill.checklists = extractLandingPageChecklists(content);
  } else if (name === 'website-redesign-complete') {
    skill.checklists = extractValidationChecklists(content);
  } else if (name === 'video-media-handling') {
    skill.promptTemplates = extractVideoTemplates(content);
    skill.checklists = extractVideoChecklists(content);
  }

  return skill;
}

function extractTemplateName(section: string, index: number): string {
  // Try to extract a meaningful name from the section
  const headerMatch = section.match(/^### ([\w\s]+)/m);
  if (headerMatch) {
    return headerMatch[1].toLowerCase().replace(/\s+/g, '').substring(0, 20);
  }
  return `template${index}`;
}

function extractChecklistItems(section: string): string[] {
  const items: string[] = [];
  const lines = section.split('\n');

  for (const line of lines) {
    // Match checkbox items or bullet points
    const checkboxMatch = line.match(/^[-*□✓✗]\s*\[?\s*[x ]?\s*\]?\s*(.+)/i);
    if (checkboxMatch) {
      items.push(checkboxMatch[1].trim());
    }
  }

  return items;
}

function extractStyleKeywords(content: string): string[] {
  const keywords: string[] = [];

  // Look for keyword sections
  const keywordSection = content.match(/### (?:Style|Aesthetic|Photography) (?:Keywords?|Styles?)[\s\S]*?```([\s\S]*?)```/i);
  if (keywordSection) {
    const keywordList = keywordSection[1].split(/[,\n]/).map(k => k.trim()).filter(k => k.length > 0 && k.length < 50);
    keywords.push(...keywordList);
  }

  return keywords;
}

// Skill-specific extractors

function extractNanoBananaTemplates(content: string): Record<string, string> {
  const templates: Record<string, string> = {};

  // Hero template
  const heroMatch = content.match(/### Hero Images[\s\S]*?```\n?([\s\S]*?)```/i);
  if (heroMatch) templates.hero = heroMatch[1].trim();

  // Product template
  const productMatch = content.match(/### Product Shots[\s\S]*?```\n?([\s\S]*?)```/i);
  if (productMatch) templates.product = productMatch[1].trim();

  // Team template
  const teamMatch = content.match(/### Team\/About Photos[\s\S]*?```\n?([\s\S]*?)```/i);
  if (teamMatch) templates.team = teamMatch[1].trim();

  // Medical template
  const medicalMatch = content.match(/### (?:Anatomy|Medical|Core Template)[\s\S]*?```\n?([\s\S]*?)```/i);
  if (medicalMatch) templates.medical = medicalMatch[1].trim();

  return templates;
}

function extractNanoBananaChecklists(content: string): Record<string, string[]> {
  const checklists: Record<string, string[]> = {};

  // Prompt quality checklist
  const qualityMatch = content.match(/### PROMPT QUALITY CHECKLIST[\s\S]*?```([\s\S]*?)```/i);
  if (qualityMatch) {
    checklists.promptQuality = qualityMatch[1]
      .split('\n')
      .filter(line => line.includes('['))
      .map(line => line.replace(/^\[[ x]\]\s*/i, '').trim())
      .filter(item => item.length > 0);
  }

  return checklists;
}

function extractPremiumDesignTemplates(content: string): Record<string, string> {
  const templates: Record<string, string> = {};

  // Glassmorphism
  const glassMatch = content.match(/### Glassmorphism[\s\S]*?```css\n?([\s\S]*?)```/i);
  if (glassMatch) templates.glassmorphism = glassMatch[1].trim();

  // Gradient text
  const gradientMatch = content.match(/### Gradient Text[\s\S]*?```css\n?([\s\S]*?)```/i);
  if (gradientMatch) templates.gradientText = gradientMatch[1].trim();

  // Noise texture
  const noiseMatch = content.match(/#### Noise & Texture[\s\S]*?```css\n?([\s\S]*?)```/i);
  if (noiseMatch) templates.noiseTexture = noiseMatch[1].trim();

  // Glow effect
  const glowMatch = content.match(/### Glow Effect[\s\S]*?```css\n?([\s\S]*?)```/i);
  if (glowMatch) templates.glowEffect = glowMatch[1].trim();

  // Lift hover
  const liftMatch = content.match(/### Hover Lift[\s\S]*?```css\n?([\s\S]*?)```/i);
  if (liftMatch) templates.liftHover = liftMatch[1].trim();

  // Magnetic button
  const magneticMatch = content.match(/### Magnetic Button[\s\S]*?```javascript\n?([\s\S]*?)```/i);
  if (magneticMatch) templates.magneticButton = magneticMatch[1].trim();

  // Float animation
  const floatMatch = content.match(/#### Breathing\/Idle[\s\S]*?```css\n?([\s\S]*?)```/i);
  if (floatMatch) templates.floatAnimation = floatMatch[1].trim();

  return templates;
}

function extractPremiumDesignChecklists(content: string): Record<string, string[]> {
  const checklists: Record<string, string[]> = {};

  // Human design checklist
  const humanMatch = content.match(/### Human Design Checklist[\s\S]*?```([\s\S]*?)```/i);
  if (humanMatch) {
    checklists.humanDesign = humanMatch[1]
      .split('\n')
      .filter(line => line.includes('□'))
      .map(line => line.replace(/^□\s*/i, '').trim())
      .filter(item => item.length > 0);
  }

  // Awwwards checklist
  const awwwardsMatch = content.match(/## 12\. Awwwards-Level Checklist[\s\S]*?```([\s\S]*?)```/i);
  if (awwwardsMatch) {
    checklists.awwwardsChecklist = awwwardsMatch[1]
      .split('\n')
      .filter(line => line.includes('□'))
      .map(line => line.replace(/^□\s*/i, '').trim())
      .filter(item => item.length > 0);
  }

  // Avoid AI phrases
  const avoidMatch = content.match(/AVOID \(AI-Sounding\):[\s\S]*?USE INSTEAD/i);
  if (avoidMatch) {
    checklists.avoidAIPhrases = avoidMatch[0]
      .split('\n')
      .filter(line => line.includes('✗'))
      .map(line => line.replace(/^✗\s*"?/i, '').replace(/"?\s*$/, '').trim())
      .filter(item => item.length > 0);
  }

  return checklists;
}

function extractLandingPageTemplates(content: string): Record<string, string> {
  const templates: Record<string, string> = {};

  // Hero section
  const heroMatch = content.match(/### Step 4: Hero Section[\s\S]*?```tsx\n?([\s\S]*?)```/i);
  if (heroMatch) templates.heroSection = heroMatch[1].trim();

  // Feature card
  const featureMatch = content.match(/### Feature Card[\s\S]*?```html\n?([\s\S]*?)```/i);
  if (featureMatch) templates.featureCard = featureMatch[1].trim();

  // Testimonial card
  const testimonialMatch = content.match(/### Testimonial Card[\s\S]*?```html\n?([\s\S]*?)```/i);
  if (testimonialMatch) templates.testimonialCard = testimonialMatch[1].trim();

  return templates;
}

function extractLandingPageChecklists(content: string): Record<string, string[]> {
  const checklists: Record<string, string[]> = {};

  // Conversion checklist
  const conversionMatch = content.match(/### Step 6: Conversion[\s\S]*?(?=##|$)/i);
  if (conversionMatch) {
    checklists.conversion = conversionMatch[0]
      .split('\n')
      .filter(line => line.includes('[ ]') || line.includes('[x]'))
      .map(line => line.replace(/^-\s*\[[ x]\]\s*/i, '').trim())
      .filter(item => item.length > 0);
  }

  // Page structure
  const structureMatch = content.match(/### Full Page Structure[\s\S]*?(?=##|$)/i);
  if (structureMatch) {
    checklists.pageStructure = structureMatch[0]
      .split('\n')
      .filter(line => line.match(/^\d+\./))
      .map(line => line.replace(/^\d+\.\s*\*\*/, '').replace(/\*\*.*$/, '').trim())
      .filter(item => item.length > 0);
  }

  return checklists;
}

function extractValidationChecklists(content: string): Record<string, string[]> {
  const checklists: Record<string, string[]> = {};

  // HTML validation
  const htmlMatch = content.match(/### 4\.1 HTML Validation[\s\S]*?(?=###|$)/i);
  if (htmlMatch) {
    checklists.htmlValidation = extractChecklistItems(htmlMatch[0]);
  }

  // Accessibility
  const a11yMatch = content.match(/### 4\.4 Accessibility[\s\S]*?(?=###|$)/i);
  if (a11yMatch) {
    checklists.accessibility = extractChecklistItems(a11yMatch[0]);
  }

  // Performance
  const perfMatch = content.match(/### 4\.5 Performance[\s\S]*?(?=###|$)/i);
  if (perfMatch) {
    checklists.performance = extractChecklistItems(perfMatch[0]);
  }

  // Mobile
  const mobileMatch = content.match(/### 4\.6 Mobile[\s\S]*?(?=###|$)/i);
  if (mobileMatch) {
    checklists.mobile = extractChecklistItems(mobileMatch[0]);
  }

  // Content
  const contentMatch = content.match(/### 5\.1 Text Content[\s\S]*?(?=###|$)/i);
  if (contentMatch) {
    checklists.content = extractChecklistItems(contentMatch[0]);
  }

  // SEO
  const seoMatch = content.match(/### 6\.1 Meta Tags[\s\S]*?(?=###|$)/i);
  if (seoMatch) {
    checklists.seo = extractChecklistItems(seoMatch[0]);
  }

  return checklists;
}

function extractVideoTemplates(content: string): Record<string, string> {
  const templates: Record<string, string> = {};

  // YouTube embed
  const youtubeMatch = content.match(/### Basic Responsive Embed[\s\S]*?```html\n?([\s\S]*?)```/i);
  if (youtubeMatch) templates.youtubeEmbed = youtubeMatch[1].trim();

  // Vimeo embed
  const vimeoMatch = content.match(/### Basic Embed[\s\S]*?```html\n?([\s\S]*?)```/i);
  if (vimeoMatch) templates.vimeoEmbed = vimeoMatch[1].trim();

  // Facade pattern
  const facadeMatch = content.match(/### Facade Pattern[\s\S]*?```html\n?([\s\S]*?)```/i);
  if (facadeMatch) templates.facadePattern = facadeMatch[1].trim();

  return templates;
}

function extractVideoChecklists(content: string): Record<string, string[]> {
  const checklists: Record<string, string[]> = {};

  // Accessibility
  const a11yMatch = content.match(/## 9\. Accessibility Checklist[\s\S]*?```([\s\S]*?)```/i);
  if (a11yMatch) {
    checklists.videoAccessibility = extractChecklistItems(a11yMatch[0]);
  }

  // Performance
  checklists.videoPerformance = [
    'Use youtube-nocookie.com for privacy',
    'Use facade pattern for lazy loading',
    'Preconnect to video hosts',
    'Use loading="lazy" on iframes',
    'Disable video backgrounds on mobile',
  ];

  return checklists;
}

/**
 * Generate TypeScript code for bundled skills
 */
function generateBundledTS(skills: ParsedSkill[]): string {
  const skillsObj: Record<string, any> = {};

  for (const skill of skills) {
    skillsObj[skill.name] = {
      id: skill.id,
      name: skill.name,
      category: skill.category,
      version: skill.version,
      content: skill.content.substring(0, 500) + '...', // Truncate for size
      priority: skill.priority,
      is_active: skill.is_active,
      created_at: 'new Date().toISOString()',
      updated_at: 'new Date().toISOString()',
      promptTemplates: skill.promptTemplates,
      styleKeywords: skill.styleKeywords,
      checklists: skill.checklists,
    };
  }

  return `/**
 * Bundled Skills - Auto-generated by sync-skills.ts
 * DO NOT EDIT MANUALLY - Run \`npm run sync-skills\` to regenerate
 *
 * Generated: ${new Date().toISOString()}
 */

import type { ParsedSkill } from '../db/skills-queries';

export const BUNDLED_SKILLS: Record<string, ParsedSkill> = ${JSON.stringify(skillsObj, null, 2)
    .replace(/"created_at": "new Date\(\)\.toISOString\(\)"/g, 'created_at: new Date().toISOString()')
    .replace(/"updated_at": "new Date\(\)\.toISOString\(\)"/g, 'updated_at: new Date().toISOString()')
    .replace(/"([^"]+)":/g, '$1:')
  };

export function getBundledSkill(name: string): ParsedSkill | undefined {
  return BUNDLED_SKILLS[name];
}

export function getBundledSkillsByCategory(category: string): ParsedSkill[] {
  return Object.values(BUNDLED_SKILLS).filter(s => s.category === category);
}

export function isSkillBundled(name: string): boolean {
  return name in BUNDLED_SKILLS;
}
`;
}

/**
 * Main function
 */
async function main() {
  console.log('🔄 Syncing skills...\n');

  const skills: ParsedSkill[] = [];

  for (const [name, config] of Object.entries(SKILL_FILES)) {
    const filePath = path.join(SKILLS_DIR, config.file);

    if (!fs.existsSync(filePath)) {
      console.log(`⚠️  Skill file not found: ${filePath}`);
      continue;
    }

    console.log(`📄 Parsing ${name}...`);
    const content = fs.readFileSync(filePath, 'utf-8');
    const skill = parseSkillFile(name, content, config);

    console.log(`   ├─ Templates: ${Object.keys(skill.promptTemplates).length}`);
    console.log(`   ├─ Keywords: ${skill.styleKeywords.length}`);
    console.log(`   └─ Checklists: ${Object.keys(skill.checklists).length}`);

    skills.push(skill);
  }

  // Generate bundled.ts
  console.log('\n📦 Generating bundled.ts...');
  const bundledCode = generateBundledTS(skills);

  // Ensure output directory exists
  const outputDir = path.dirname(OUTPUT_FILE);
  if (!fs.existsSync(outputDir)) {
    fs.mkdirSync(outputDir, { recursive: true });
  }

  fs.writeFileSync(OUTPUT_FILE, bundledCode, 'utf-8');
  console.log(`✅ Written to ${OUTPUT_FILE}`);

  // Check for --db flag
  if (process.argv.includes('--db')) {
    console.log('\n📤 Database upload requested but not implemented in this script.');
    console.log('   Run migrations manually: npx wrangler d1 execute redesign-db --file migrations/002_skills_models.sql');
  }

  console.log('\n✨ Skills sync complete!');
}

// Run
main().catch(console.error);
