import type { Project, ProjectStatus, ListProjectsParams } from '../types';

/**
 * Create a new project
 */
export async function createProject(
  db: D1Database,
  project: {
    id: string;
    url: string;
    normalized_url: string;
    business_type: string;
  }
): Promise<Project> {
  const result = await db
    .prepare(
      `INSERT INTO projects (id, url, normalized_url, business_type, status)
       VALUES (?, ?, ?, ?, 'pending')
       RETURNING *`
    )
    .bind(project.id, project.url, project.normalized_url, project.business_type)
    .first<Project>();

  if (!result) {
    throw new Error('Failed to create project');
  }

  return result;
}

/**
 * Update project fields
 */
export async function updateProject(
  db: D1Database,
  id: string,
  updates: Partial<{
    status: ProjectStatus;
    screenshot_key: string;
    screenshot_url: string;
    analysis_json: string;
    generated_html: string;
    validation_passed: number;
    validation_errors: string;
    pages_project: string;
    preview_url: string;
    error_message: string;
    retry_count: number;
    completed_at: string;
  }>
): Promise<Project | null> {
  const fields: string[] = ['updated_at = datetime("now")'];
  const values: (string | number | null)[] = [];

  for (const [key, value] of Object.entries(updates)) {
    if (value !== undefined) {
      fields.push(`${key} = ?`);
      values.push(value);
    }
  }

  values.push(id);

  const result = await db
    .prepare(`UPDATE projects SET ${fields.join(', ')} WHERE id = ? RETURNING *`)
    .bind(...values)
    .first<Project>();

  return result;
}

/**
 * Get project by ID
 */
export async function getProject(
  db: D1Database,
  id: string
): Promise<Project | null> {
  return db
    .prepare('SELECT * FROM projects WHERE id = ?')
    .bind(id)
    .first<Project>();
}

/**
 * Get project by normalized URL (for deduplication)
 */
export async function getProjectByUrl(
  db: D1Database,
  normalizedUrl: string
): Promise<Project | null> {
  return db
    .prepare(
      'SELECT * FROM projects WHERE normalized_url = ? ORDER BY created_at DESC LIMIT 1'
    )
    .bind(normalizedUrl)
    .first<Project>();
}

/**
 * List projects with filtering and pagination
 */
export async function listProjects(
  db: D1Database,
  params: ListProjectsParams
): Promise<{ projects: Project[]; total: number }> {
  const { status, limit, offset } = params;

  let whereClause = '';
  const bindValues: (string | number)[] = [];

  if (status) {
    whereClause = 'WHERE status = ?';
    bindValues.push(status);
  }

  // Get total count
  const countResult = await db
    .prepare(`SELECT COUNT(*) as count FROM projects ${whereClause}`)
    .bind(...bindValues)
    .first<{ count: number }>();

  const total = countResult?.count ?? 0;

  // Get projects
  const projects = await db
    .prepare(
      `SELECT * FROM projects ${whereClause}
       ORDER BY created_at DESC
       LIMIT ? OFFSET ?`
    )
    .bind(...bindValues, limit, offset)
    .all<Project>();

  return {
    projects: projects.results ?? [],
    total,
  };
}

/**
 * Delete project
 */
export async function deleteProject(
  db: D1Database,
  id: string
): Promise<boolean> {
  const result = await db
    .prepare('DELETE FROM projects WHERE id = ?')
    .bind(id)
    .run();

  return result.meta.changes > 0;
}

/**
 * Increment retry count and optionally set error
 */
export async function incrementRetry(
  db: D1Database,
  id: string,
  errorMessage?: string
): Promise<Project | null> {
  const updates: Record<string, string | number> = {
    retry_count: 1, // Will be incremented via SQL
  };

  if (errorMessage) {
    updates.error_message = errorMessage;
  }

  const result = await db
    .prepare(
      `UPDATE projects
       SET retry_count = retry_count + 1,
           error_message = COALESCE(?, error_message),
           updated_at = datetime('now')
       WHERE id = ?
       RETURNING *`
    )
    .bind(errorMessage ?? null, id)
    .first<Project>();

  return result;
}
