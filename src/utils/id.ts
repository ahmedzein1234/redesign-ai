import { nanoid } from 'nanoid';

/**
 * Generate a unique project ID
 * Format: rd_XXXXXXXXXX (12 chars total)
 */
export function generateProjectId(): string {
  return `rd_${nanoid(10)}`;
}

/**
 * Generate a unique outreach ID
 */
export function generateOutreachId(): string {
  return `or_${nanoid(10)}`;
}

/**
 * Validate project ID format
 */
export function isValidProjectId(id: string): boolean {
  return /^rd_[A-Za-z0-9_-]{10}$/.test(id);
}
