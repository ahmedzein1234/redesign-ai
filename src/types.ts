import { z } from 'zod';

// Cloudflare Bindings
export interface Bindings {
  DB: D1Database;
  ASSETS: R2Bucket;
  CACHE: KVNamespace;
  BROWSER: Fetcher;
  OPENROUTER_API_KEY: string;
  REPLICATE_API_KEY?: string;      // For image upscaling & generation
  HUGGINGFACE_API_KEY?: string;    // Fallback models
  UNSPLASH_ACCESS_KEY?: string;    // Stock photos
  API_SECRET_KEY: string;
  ENVIRONMENT: string;
}

// Business Types
export const BusinessTypes = [
  'medical',
  'dental',
  'veterinary',
  'realestate',
  'legal',
  'physio',
  'restaurant',
  'retail',
  'other',
] as const;

export type BusinessType = (typeof BusinessTypes)[number];

// Project Status
export const ProjectStatuses = [
  'pending',
  'screenshotting',
  'scraping',
  'analyzing',
  'generating_images', // AI image generation step
  'upscaling',         // Image upscaling step
  'generating',        // HTML generation
  'validating',
  'deploying',
  'completed',
  'failed',
] as const;

export type ProjectStatus = (typeof ProjectStatuses)[number];

// Project
export interface Project {
  id: string;
  url: string;
  normalized_url: string;
  business_type: BusinessType;
  status: ProjectStatus;
  screenshot_key: string | null;
  screenshot_url: string | null;
  analysis_json: string | null;
  generated_html: string | null;
  validation_passed: number;
  validation_errors: string | null;
  pages_project: string | null;
  preview_url: string | null;
  error_message: string | null;
  retry_count: number;
  created_at: string;
  updated_at: string;
  completed_at: string | null;
}

// Analysis Result
export interface AnalysisResult {
  business: {
    name: string;
    type: string;
    tagline?: string;
    description?: string;
  };
  services: string[];
  contact: {
    phone?: string;
    email?: string;
    address?: string;
    hours?: string;
  };
  testimonials: Array<{
    text: string;
    author?: string;
  }>;
  currentDesign: {
    era: string;
    issues: string[];
    strengths: string[];
  };
  redesignBrief: {
    primaryColor: string;
    secondaryColor: string;
    accentColor: string;
    typography: {
      headings: string;
      body: string;
    };
    layout: string;
    sections: string[];
  };
  branding?: {
    logoUrl: string | null;
    faviconUrl: string | null;
    preserveColors: boolean;
    socialLinks: Record<string, string>;
  };
}

// Validation Result
export interface ValidationResult {
  passed: boolean;
  errors: string[];
  warnings: string[];
}

// Image mode options
export const ImageModes = ['original', 'ai_generated', 'stock', 'mixed'] as const;
export type ImageMode = (typeof ImageModes)[number];

// Color mode options
export const ColorModes = ['preserve', 'ai_suggested', 'custom'] as const;
export type ColorMode = (typeof ColorModes)[number];

// Style presets
export const StylePresets = [
  'modern',
  'minimalist',
  'bold',
  'corporate',
  'creative',
  'healthcare',
  'tech',
  'luxury',
] as const;
export type StylePreset = (typeof StylePresets)[number];

// Generation modes
export const GenerationModes = ['single', 'multipage'] as const;
export type GenerationMode = (typeof GenerationModes)[number];

// A/B variant count
export const VariantCounts = [1, 2, 3] as const;
export type VariantCount = (typeof VariantCounts)[number];

// Performance score
export interface PerformanceScore {
  overall: number;           // 0-100
  loadTime: string;          // Estimated load time
  mobileScore: number;       // Mobile friendliness 0-100
  accessibilityScore: number; // WCAG score 0-100
  seoScore: number;          // SEO readiness 0-100
  issues: string[];          // List of issues found
  improvements: string[];    // Suggested improvements
}

// Multi-page result
export interface MultiPageProject {
  pages: Array<{
    type: string;
    filename: string;
    title: string;
    html: string;
  }>;
  navigation: Array<{
    label: string;
    url: string;
  }>;
}

// A/B Variant
export interface DesignVariant {
  id: string;
  name: string;
  html: string;
  stylePreset: string;
  thumbnailUrl?: string;
}

// API Schemas
export const RedesignRequestSchema = z.object({
  url: z.string().url('Invalid URL format'),
  business_type: z.enum(BusinessTypes).optional().default('other'),

  // Image options
  image_mode: z.enum(ImageModes).optional().default('original'),
  upscale_images: z.boolean().optional().default(false),

  // Color options
  color_mode: z.enum(ColorModes).optional().default('preserve'),
  custom_colors: z.object({
    primary: z.string().optional(),
    secondary: z.string().optional(),
    accent: z.string().optional(),
  }).optional(),

  // Style preset
  style_preset: z.enum(StylePresets).optional().default('modern'),

  // Multi-page options
  generation_mode: z.enum(GenerationModes).optional().default('single'),

  // A/B variants
  variant_count: z.number().min(1).max(3).optional().default(1),

  // White-label options
  white_label: z.boolean().optional().default(false),
  custom_branding: z.object({
    company_name: z.string().optional(),
    logo_url: z.string().optional(),
    primary_color: z.string().optional(),
  }).optional(),
});

export type RedesignRequest = z.infer<typeof RedesignRequestSchema>;

export const ListProjectsSchema = z.object({
  status: z.enum(ProjectStatuses).optional(),
  limit: z.coerce.number().min(1).max(100).optional().default(20),
  offset: z.coerce.number().min(0).optional().default(0),
});

export type ListProjectsParams = z.infer<typeof ListProjectsSchema>;

// API Response
export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  error?: string;
  code?: string;
}
