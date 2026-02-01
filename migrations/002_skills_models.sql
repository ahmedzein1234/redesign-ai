-- Skills and Models Registry Migration
-- Enables dynamic prompt enhancement and centralized model management

-- Skills storage table
CREATE TABLE IF NOT EXISTS skills (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL UNIQUE,
  category TEXT NOT NULL,  -- 'design', 'image', 'validation', 'content'
  version INTEGER DEFAULT 1,
  content TEXT NOT NULL,   -- Full markdown content
  prompt_templates TEXT,   -- JSON: extracted prompt templates
  style_keywords TEXT,     -- JSON: style keywords for image generation
  checklists TEXT,         -- JSON: validation checklists
  priority INTEGER DEFAULT 5,  -- 1-10, higher = more important
  is_active INTEGER DEFAULT 1,
  created_at TEXT DEFAULT (datetime('now')),
  updated_at TEXT DEFAULT (datetime('now'))
);

-- Create indexes for common queries
CREATE INDEX IF NOT EXISTS idx_skills_category ON skills(category);
CREATE INDEX IF NOT EXISTS idx_skills_name ON skills(name);
CREATE INDEX IF NOT EXISTS idx_skills_active ON skills(is_active);

-- Track which skills were used per project
CREATE TABLE IF NOT EXISTS skill_usage (
  id TEXT PRIMARY KEY,
  project_id TEXT NOT NULL,
  skill_id TEXT NOT NULL,
  skill_version INTEGER,
  context TEXT,  -- 'image_gen', 'html_gen', 'validation', 'content'
  created_at TEXT DEFAULT (datetime('now')),
  FOREIGN KEY (project_id) REFERENCES projects(id) ON DELETE CASCADE,
  FOREIGN KEY (skill_id) REFERENCES skills(id) ON DELETE SET NULL
);

CREATE INDEX IF NOT EXISTS idx_skill_usage_project ON skill_usage(project_id);
CREATE INDEX IF NOT EXISTS idx_skill_usage_skill ON skill_usage(skill_id);

-- Models registry table
CREATE TABLE IF NOT EXISTS models (
  id TEXT PRIMARY KEY,
  provider TEXT NOT NULL,      -- 'openrouter', 'google', 'replicate', 'huggingface'
  model_id TEXT NOT NULL,      -- e.g., 'anthropic/claude-3.5-sonnet', 'gemini-2.0-flash-001'
  display_name TEXT NOT NULL,
  purpose TEXT NOT NULL,       -- 'analysis', 'generation', 'image', 'content', 'validation'
  cost_per_1k_tokens REAL,     -- For LLMs
  cost_per_image REAL,         -- For image models
  max_tokens INTEGER,
  temperature_default REAL DEFAULT 0.7,
  is_primary INTEGER DEFAULT 0,  -- Primary model for this purpose
  fallback_model_id TEXT,        -- Model to use if this fails
  is_active INTEGER DEFAULT 1,
  created_at TEXT DEFAULT (datetime('now')),
  updated_at TEXT DEFAULT (datetime('now')),
  FOREIGN KEY (fallback_model_id) REFERENCES models(id) ON DELETE SET NULL
);

CREATE INDEX IF NOT EXISTS idx_models_purpose ON models(purpose);
CREATE INDEX IF NOT EXISTS idx_models_provider ON models(provider);
CREATE INDEX IF NOT EXISTS idx_models_primary ON models(is_primary);
CREATE INDEX IF NOT EXISTS idx_models_active ON models(is_active);

-- Seed default models
INSERT OR IGNORE INTO models (id, provider, model_id, display_name, purpose, cost_per_1k_tokens, max_tokens, temperature_default, is_primary) VALUES
  -- Analysis models
  ('model_analysis_gemini', 'openrouter', 'google/gemini-2.0-flash-001', 'Gemini 2.0 Flash', 'analysis', 0.0001, 8192, 0.4, 1),
  ('model_analysis_claude', 'openrouter', 'anthropic/claude-3.5-sonnet', 'Claude 3.5 Sonnet', 'analysis', 0.003, 8192, 0.4, 0),

  -- HTML Generation models
  ('model_generation_gemini', 'openrouter', 'google/gemini-2.0-flash-001', 'Gemini 2.0 Flash', 'generation', 0.0001, 16000, 0.4, 1),
  ('model_generation_claude', 'openrouter', 'anthropic/claude-3.5-sonnet', 'Claude 3.5 Sonnet', 'generation', 0.003, 16000, 0.5, 0),

  -- Content generation models
  ('model_content_gemini', 'openrouter', 'google/gemini-2.0-flash-001', 'Gemini 2.0 Flash', 'content', 0.0001, 4096, 0.7, 1),

  -- Image generation models
  ('model_image_nanobanana', 'google', 'gemini-2.0-flash-exp-image-generation', 'Nano Banana Pro', 'image', NULL, NULL, NULL, 1),
  ('model_image_flux', 'replicate', 'black-forest-labs/flux-schnell', 'Flux Schnell', 'image', NULL, NULL, NULL, 0),

  -- Validation models
  ('model_validation_kimi', 'openrouter', 'moonshotai/kimi-k2.5', 'Kimi K2.5', 'validation', 0.0005, 8192, 0.3, 1);

-- Update fallback chains
UPDATE models SET fallback_model_id = 'model_analysis_claude' WHERE id = 'model_analysis_gemini';
UPDATE models SET fallback_model_id = 'model_generation_claude' WHERE id = 'model_generation_gemini';
UPDATE models SET fallback_model_id = 'model_image_flux' WHERE id = 'model_image_nanobanana';

-- Set cost_per_image for image models
UPDATE models SET cost_per_image = 0.05 WHERE id = 'model_image_nanobanana';
UPDATE models SET cost_per_image = 0.02 WHERE id = 'model_image_flux';

-- Seed default skills (will be populated by sync-skills script)
INSERT OR IGNORE INTO skills (id, name, category, content, priority) VALUES
  ('skill_nanobanana', 'nanobanana-pro', 'image', 'Skill content will be synced from markdown file', 10),
  ('skill_premium_design', 'premium-web-design', 'design', 'Skill content will be synced from markdown file', 10),
  ('skill_landing_page', 'design-landing-page', 'design', 'Skill content will be synced from markdown file', 8),
  ('skill_redesign_complete', 'website-redesign-complete', 'validation', 'Skill content will be synced from markdown file', 9),
  ('skill_video_handling', 'video-media-handling', 'content', 'Skill content will be synced from markdown file', 7);
