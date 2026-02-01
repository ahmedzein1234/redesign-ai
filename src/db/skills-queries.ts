/**
 * Database queries for Skills and Models tables
 */

import { generateProjectId } from '../utils/id';

// Types
export interface Skill {
  id: string;
  name: string;
  category: 'design' | 'image' | 'validation' | 'content';
  version: number;
  content: string;
  prompt_templates: string | null;  // JSON
  style_keywords: string | null;    // JSON
  checklists: string | null;        // JSON
  priority: number;
  is_active: number;
  created_at: string;
  updated_at: string;
}

export interface ParsedSkill extends Omit<Skill, 'prompt_templates' | 'style_keywords' | 'checklists'> {
  promptTemplates: Record<string, string>;
  styleKeywords: string[];
  checklists: Record<string, string[]>;
}

export interface Model {
  id: string;
  provider: 'openrouter' | 'google' | 'replicate' | 'huggingface';
  model_id: string;
  display_name: string;
  purpose: 'analysis' | 'generation' | 'image' | 'content' | 'validation';
  cost_per_1k_tokens: number | null;
  cost_per_image: number | null;
  max_tokens: number | null;
  temperature_default: number;
  is_primary: number;
  fallback_model_id: string | null;
  is_active: number;
  created_at: string;
  updated_at: string;
}

export interface SkillUsage {
  id: string;
  project_id: string;
  skill_id: string;
  skill_version: number;
  context: string;
  created_at: string;
}

// ==================== SKILLS QUERIES ====================

/**
 * Get a skill by name
 */
export async function getSkillByName(
  db: D1Database,
  name: string
): Promise<Skill | null> {
  return db
    .prepare('SELECT * FROM skills WHERE name = ? AND is_active = 1')
    .bind(name)
    .first<Skill>();
}

/**
 * Get a skill by ID
 */
export async function getSkillById(
  db: D1Database,
  id: string
): Promise<Skill | null> {
  return db
    .prepare('SELECT * FROM skills WHERE id = ?')
    .bind(id)
    .first<Skill>();
}

/**
 * Get all skills in a category
 */
export async function getSkillsByCategory(
  db: D1Database,
  category: string
): Promise<Skill[]> {
  const result = await db
    .prepare('SELECT * FROM skills WHERE category = ? AND is_active = 1 ORDER BY priority DESC')
    .bind(category)
    .all<Skill>();

  return result.results ?? [];
}

/**
 * Get all active skills
 */
export async function getAllSkills(
  db: D1Database
): Promise<Skill[]> {
  const result = await db
    .prepare('SELECT * FROM skills WHERE is_active = 1 ORDER BY category, priority DESC')
    .all<Skill>();

  return result.results ?? [];
}

/**
 * Upsert a skill (insert or update)
 */
export async function upsertSkill(
  db: D1Database,
  skill: {
    id?: string;
    name: string;
    category: string;
    content: string;
    prompt_templates?: string;
    style_keywords?: string;
    checklists?: string;
    priority?: number;
  }
): Promise<Skill | null> {
  const id = skill.id || `skill_${generateProjectId()}`;

  // Check if skill exists
  const existing = await getSkillByName(db, skill.name);

  if (existing) {
    // Update existing skill
    const result = await db
      .prepare(`
        UPDATE skills SET
          category = ?,
          version = version + 1,
          content = ?,
          prompt_templates = COALESCE(?, prompt_templates),
          style_keywords = COALESCE(?, style_keywords),
          checklists = COALESCE(?, checklists),
          priority = COALESCE(?, priority),
          updated_at = datetime('now')
        WHERE name = ?
        RETURNING *
      `)
      .bind(
        skill.category,
        skill.content,
        skill.prompt_templates ?? null,
        skill.style_keywords ?? null,
        skill.checklists ?? null,
        skill.priority ?? null,
        skill.name
      )
      .first<Skill>();

    return result;
  } else {
    // Insert new skill
    const result = await db
      .prepare(`
        INSERT INTO skills (id, name, category, content, prompt_templates, style_keywords, checklists, priority)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)
        RETURNING *
      `)
      .bind(
        id,
        skill.name,
        skill.category,
        skill.content,
        skill.prompt_templates ?? null,
        skill.style_keywords ?? null,
        skill.checklists ?? null,
        skill.priority ?? 5
      )
      .first<Skill>();

    return result;
  }
}

/**
 * Delete a skill
 */
export async function deleteSkill(
  db: D1Database,
  id: string
): Promise<boolean> {
  const result = await db
    .prepare('DELETE FROM skills WHERE id = ?')
    .bind(id)
    .run();

  return result.meta.changes > 0;
}

/**
 * Deactivate a skill (soft delete)
 */
export async function deactivateSkill(
  db: D1Database,
  id: string
): Promise<Skill | null> {
  return db
    .prepare('UPDATE skills SET is_active = 0, updated_at = datetime("now") WHERE id = ? RETURNING *')
    .bind(id)
    .first<Skill>();
}

// ==================== SKILL USAGE QUERIES ====================

/**
 * Track skill usage for a project
 */
export async function trackSkillUsage(
  db: D1Database,
  projectId: string,
  skillId: string,
  context: string,
  skillVersion?: number
): Promise<SkillUsage | null> {
  const id = generateProjectId();

  return db
    .prepare(`
      INSERT INTO skill_usage (id, project_id, skill_id, skill_version, context)
      VALUES (?, ?, ?, ?, ?)
      RETURNING *
    `)
    .bind(id, projectId, skillId, skillVersion ?? 1, context)
    .first<SkillUsage>();
}

/**
 * Get skill usage for a project
 */
export async function getSkillUsageForProject(
  db: D1Database,
  projectId: string
): Promise<SkillUsage[]> {
  const result = await db
    .prepare('SELECT * FROM skill_usage WHERE project_id = ? ORDER BY created_at')
    .bind(projectId)
    .all<SkillUsage>();

  return result.results ?? [];
}

/**
 * Get usage statistics for a skill
 */
export async function getSkillUsageStats(
  db: D1Database,
  skillId: string
): Promise<{ total: number; byContext: Record<string, number> }> {
  const totalResult = await db
    .prepare('SELECT COUNT(*) as count FROM skill_usage WHERE skill_id = ?')
    .bind(skillId)
    .first<{ count: number }>();

  const byContextResult = await db
    .prepare('SELECT context, COUNT(*) as count FROM skill_usage WHERE skill_id = ? GROUP BY context')
    .bind(skillId)
    .all<{ context: string; count: number }>();

  const byContext: Record<string, number> = {};
  for (const row of byContextResult.results ?? []) {
    byContext[row.context] = row.count;
  }

  return {
    total: totalResult?.count ?? 0,
    byContext,
  };
}

// ==================== MODELS QUERIES ====================

/**
 * Get a model by ID
 */
export async function getModelById(
  db: D1Database,
  id: string
): Promise<Model | null> {
  return db
    .prepare('SELECT * FROM models WHERE id = ?')
    .bind(id)
    .first<Model>();
}

/**
 * Get primary model for a purpose
 */
export async function getPrimaryModelForPurpose(
  db: D1Database,
  purpose: string
): Promise<Model | null> {
  return db
    .prepare('SELECT * FROM models WHERE purpose = ? AND is_primary = 1 AND is_active = 1')
    .bind(purpose)
    .first<Model>();
}

/**
 * Get all models for a purpose
 */
export async function getModelsForPurpose(
  db: D1Database,
  purpose: string
): Promise<Model[]> {
  const result = await db
    .prepare('SELECT * FROM models WHERE purpose = ? AND is_active = 1 ORDER BY is_primary DESC')
    .bind(purpose)
    .all<Model>();

  return result.results ?? [];
}

/**
 * Get all active models
 */
export async function getAllModels(
  db: D1Database
): Promise<Model[]> {
  const result = await db
    .prepare('SELECT * FROM models WHERE is_active = 1 ORDER BY purpose, is_primary DESC')
    .all<Model>();

  return result.results ?? [];
}

/**
 * Get fallback chain for a model
 */
export async function getModelFallbackChain(
  db: D1Database,
  modelId: string,
  maxDepth: number = 3
): Promise<Model[]> {
  const chain: Model[] = [];
  let currentId: string | null = modelId;
  let depth = 0;

  while (currentId && depth < maxDepth) {
    const model = await getModelById(db, currentId);
    if (!model) break;

    chain.push(model);
    currentId = model.fallback_model_id;
    depth++;
  }

  return chain;
}

/**
 * Set a model as primary for its purpose
 */
export async function setModelAsPrimary(
  db: D1Database,
  modelId: string
): Promise<Model | null> {
  // Get the model to find its purpose
  const model = await getModelById(db, modelId);
  if (!model) return null;

  // Unset other primary models for this purpose
  await db
    .prepare('UPDATE models SET is_primary = 0, updated_at = datetime("now") WHERE purpose = ? AND is_primary = 1')
    .bind(model.purpose)
    .run();

  // Set this model as primary
  return db
    .prepare('UPDATE models SET is_primary = 1, updated_at = datetime("now") WHERE id = ? RETURNING *')
    .bind(modelId)
    .first<Model>();
}

/**
 * Update model configuration
 */
export async function updateModel(
  db: D1Database,
  id: string,
  updates: Partial<{
    display_name: string;
    cost_per_1k_tokens: number;
    cost_per_image: number;
    max_tokens: number;
    temperature_default: number;
    fallback_model_id: string;
    is_active: number;
  }>
): Promise<Model | null> {
  const fields: string[] = ['updated_at = datetime("now")'];
  const values: (string | number | null)[] = [];

  for (const [key, value] of Object.entries(updates)) {
    if (value !== undefined) {
      fields.push(`${key} = ?`);
      values.push(value);
    }
  }

  values.push(id);

  return db
    .prepare(`UPDATE models SET ${fields.join(', ')} WHERE id = ? RETURNING *`)
    .bind(...values)
    .first<Model>();
}

/**
 * Create a new model
 */
export async function createModel(
  db: D1Database,
  model: {
    provider: string;
    model_id: string;
    display_name: string;
    purpose: string;
    cost_per_1k_tokens?: number;
    cost_per_image?: number;
    max_tokens?: number;
    temperature_default?: number;
    is_primary?: number;
    fallback_model_id?: string;
  }
): Promise<Model | null> {
  const id = `model_${model.purpose}_${generateProjectId()}`;

  return db
    .prepare(`
      INSERT INTO models (
        id, provider, model_id, display_name, purpose,
        cost_per_1k_tokens, cost_per_image, max_tokens,
        temperature_default, is_primary, fallback_model_id
      )
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      RETURNING *
    `)
    .bind(
      id,
      model.provider,
      model.model_id,
      model.display_name,
      model.purpose,
      model.cost_per_1k_tokens ?? null,
      model.cost_per_image ?? null,
      model.max_tokens ?? null,
      model.temperature_default ?? 0.7,
      model.is_primary ?? 0,
      model.fallback_model_id ?? null
    )
    .first<Model>();
}

/**
 * Parse skill JSON fields into typed objects
 */
export function parseSkill(skill: Skill): ParsedSkill {
  let promptTemplates: Record<string, string> = {};
  let styleKeywords: string[] = [];
  let checklists: Record<string, string[]> = {};

  try {
    if (skill.prompt_templates) {
      promptTemplates = JSON.parse(skill.prompt_templates);
    }
  } catch (e) {
    console.warn(`Failed to parse prompt_templates for skill ${skill.name}:`, e);
  }

  try {
    if (skill.style_keywords) {
      styleKeywords = JSON.parse(skill.style_keywords);
    }
  } catch (e) {
    console.warn(`Failed to parse style_keywords for skill ${skill.name}:`, e);
  }

  try {
    if (skill.checklists) {
      checklists = JSON.parse(skill.checklists);
    }
  } catch (e) {
    console.warn(`Failed to parse checklists for skill ${skill.name}:`, e);
  }

  return {
    ...skill,
    promptTemplates,
    styleKeywords,
    checklists,
  };
}
