/**
 * Validate and normalize URL for consistent storage and lookup
 */
export function normalizeUrl(urlString: string): string {
  try {
    const url = new URL(urlString);

    // Force lowercase hostname
    let normalized = url.hostname.toLowerCase();

    // Remove www prefix
    if (normalized.startsWith('www.')) {
      normalized = normalized.slice(4);
    }

    // Add path (remove trailing slash except for root)
    let path = url.pathname;
    if (path !== '/' && path.endsWith('/')) {
      path = path.slice(0, -1);
    }

    // Include path for non-root URLs
    if (path !== '/') {
      normalized += path;
    }

    return normalized;
  } catch {
    throw new Error(`Invalid URL: ${urlString}`);
  }
}

/**
 * Ensure URL has protocol
 */
export function ensureProtocol(urlString: string): string {
  if (!urlString.startsWith('http://') && !urlString.startsWith('https://')) {
    return `https://${urlString}`;
  }
  return urlString;
}

/**
 * Extract domain from URL
 */
export function extractDomain(urlString: string): string {
  try {
    const url = new URL(ensureProtocol(urlString));
    return url.hostname.replace(/^www\./, '');
  } catch {
    return urlString;
  }
}

/**
 * Validate URL is accessible (basic check)
 */
export function isValidUrl(urlString: string): boolean {
  try {
    const url = new URL(ensureProtocol(urlString));
    return ['http:', 'https:'].includes(url.protocol);
  } catch {
    return false;
  }
}
