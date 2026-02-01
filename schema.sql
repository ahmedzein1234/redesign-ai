-- ReDesign.ai Database Schema

-- Projects table
CREATE TABLE IF NOT EXISTS projects (
    id TEXT PRIMARY KEY,
    url TEXT NOT NULL,
    normalized_url TEXT NOT NULL,
    business_type TEXT NOT NULL DEFAULT 'other',
    status TEXT NOT NULL DEFAULT 'pending',

    -- Screenshots
    screenshot_key TEXT,
    screenshot_url TEXT,

    -- Analysis results
    analysis_json TEXT,

    -- Generated content
    generated_html TEXT,
    validation_passed INTEGER DEFAULT 0,
    validation_errors TEXT,

    -- Deployment
    pages_project TEXT,
    preview_url TEXT,

    -- Error tracking
    error_message TEXT,
    retry_count INTEGER DEFAULT 0,

    -- Timestamps
    created_at TEXT DEFAULT (datetime('now')),
    updated_at TEXT DEFAULT (datetime('now')),
    completed_at TEXT
);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_projects_status ON projects(status);
CREATE INDEX IF NOT EXISTS idx_projects_created_at ON projects(created_at);
CREATE INDEX IF NOT EXISTS idx_projects_normalized_url ON projects(normalized_url);

-- Outreach/CRM table for tracking contacts
CREATE TABLE IF NOT EXISTS outreach (
    id TEXT PRIMARY KEY,
    project_id TEXT NOT NULL,
    business_name TEXT,
    contact_email TEXT,
    contact_phone TEXT,
    status TEXT DEFAULT 'pending',
    notes TEXT,
    created_at TEXT DEFAULT (datetime('now')),
    updated_at TEXT DEFAULT (datetime('now')),
    FOREIGN KEY (project_id) REFERENCES projects(id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_outreach_project_id ON outreach(project_id);
CREATE INDEX IF NOT EXISTS idx_outreach_status ON outreach(status);
