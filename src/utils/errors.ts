export type ErrorCode =
  | 'INVALID_URL'
  | 'SCREENSHOT_FAILED'
  | 'SCRAPE_FAILED'
  | 'ANALYSIS_FAILED'
  | 'GENERATION_FAILED'
  | 'VALIDATION_FAILED'
  | 'DEPLOYMENT_FAILED'
  | 'NOT_FOUND'
  | 'UNAUTHORIZED'
  | 'RATE_LIMITED'
  | 'INTERNAL_ERROR';

export class AppError extends Error {
  constructor(
    message: string,
    public code: ErrorCode,
    public statusCode: number = 500,
    public details?: Record<string, unknown>
  ) {
    super(message);
    this.name = 'AppError';
  }

  toJSON() {
    return {
      success: false,
      error: this.message,
      code: this.code,
      details: this.details,
    };
  }
}

export class InvalidUrlError extends AppError {
  constructor(url: string) {
    super(`Invalid or inaccessible URL: ${url}`, 'INVALID_URL', 400);
  }
}

export class ScreenshotError extends AppError {
  constructor(message: string) {
    super(message, 'SCREENSHOT_FAILED', 500);
  }
}

export class ScrapeError extends AppError {
  constructor(message: string) {
    super(message, 'SCRAPE_FAILED', 500);
  }
}

export class AnalysisError extends AppError {
  constructor(message: string) {
    super(message, 'ANALYSIS_FAILED', 500);
  }
}

export class GenerationError extends AppError {
  constructor(message: string) {
    super(message, 'GENERATION_FAILED', 500);
  }
}

export class ValidationError extends AppError {
  constructor(errors: string[]) {
    super(`Validation failed: ${errors.join(', ')}`, 'VALIDATION_FAILED', 400, {
      errors,
    });
  }
}

export class DeploymentError extends AppError {
  constructor(message: string) {
    super(message, 'DEPLOYMENT_FAILED', 500);
  }
}

export class NotFoundError extends AppError {
  constructor(resource: string) {
    super(`${resource} not found`, 'NOT_FOUND', 404);
  }
}

export class UnauthorizedError extends AppError {
  constructor() {
    super('Unauthorized', 'UNAUTHORIZED', 401);
  }
}

export class RateLimitError extends AppError {
  constructor() {
    super('Rate limit exceeded', 'RATE_LIMITED', 429);
  }
}
