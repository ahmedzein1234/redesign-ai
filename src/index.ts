import { Hono } from 'hono';
import { cors } from 'hono/cors';
import { z } from 'zod';
import type { Bindings, Project, AnalysisResult, ImageMode, ColorMode, StylePreset, GenerationMode, PerformanceScore, DesignVariant } from './types';
import { RedesignRequestSchema, ListProjectsSchema, StylePresets } from './types';
import { generateProjectId } from './utils/id';
import { normalizeUrl, ensureProtocol } from './utils/url';
import { AppError, NotFoundError, UnauthorizedError } from './utils/errors';
import {
  createProject,
  updateProject,
  getProject,
  listProjects,
  deleteProject,
} from './db/queries';
import { captureScreenshot, storeScreenshot, deleteScreenshot } from './services/screenshot';
import { scrapeWebsite } from './services/scraper';
import { analyzeWebsite } from './services/analyzer';
import { generateHtml } from './services/generator';
import { generateFromTemplate } from './services/template-generator';
import { validateHtml, validateWithVision } from './services/validator';
import { generateAssets, determineAssetNeeds, storeAssets, type GeneratedAssets } from './services/assets';
import { deployToPages, deletePages } from './services/deployer';
import { upscaleImages as upscaleImagesService } from './services/upscaler';
import { generateImages, getCuratedStockImages } from './services/image-generator';
import { processChat } from './services/chat';
import { calculatePerformanceScore } from './services/performance-scorer';
import { generateMultiPageSite } from './services/multipage-generator';
import { getFormHtml } from './templates/form';

// Extended options for redesign
interface RedesignOptions {
  imageMode: ImageMode;
  upscaleImages: boolean;
  colorMode: ColorMode;
  customColors?: { primary?: string; secondary?: string; accent?: string };
  stylePreset: StylePreset;
  generationMode: GenerationMode;
  variantCount: number;
  whiteLabel: boolean;
  customBranding?: { company_name?: string; logo_url?: string };
}

const app = new Hono<{ Bindings: Bindings }>();

// CORS
app.use('*', cors());

// Auth middleware (skip for public routes)
app.use('/api/*', async (c, next) => {
  // Skip auth for the form UI endpoints that poll status
  if (c.req.path.startsWith('/api/projects/') && c.req.method === 'GET') {
    return next();
  }

  // For now, allow all requests (you can add API key auth later)
  // const apiKey = c.req.header('Authorization')?.replace('Bearer ', '');
  // if (apiKey !== c.env.API_SECRET_KEY) {
  //   throw new UnauthorizedError();
  // }

  return next();
});

// Error handler
app.onError((err, c) => {
  console.error('Error:', err);

  if (err instanceof AppError) {
    return c.json(err.toJSON(), err.statusCode as 400 | 404 | 500);
  }

  if (err instanceof z.ZodError) {
    return c.json(
      {
        success: false,
        error: 'Validation error',
        details: err.errors,
      },
      400
    );
  }

  return c.json(
    {
      success: false,
      error: err.message || 'Internal server error',
    },
    500
  );
});

// Health check
app.get('/health', (c) => {
  return c.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Web form UI
app.get('/', (c) => {
  return c.html(getFormHtml());
});

// Main redesign endpoint - runs synchronously for reliability
app.post('/api/redesign', async (c) => {
  const body = await c.req.json();
  const parsed = RedesignRequestSchema.parse(body);

  const fullUrl = ensureProtocol(parsed.url);
  const normalized = normalizeUrl(fullUrl);

  // Build options object
  const options: RedesignOptions = {
    imageMode: parsed.image_mode || 'original',
    upscaleImages: parsed.upscale_images || false,
    colorMode: parsed.color_mode || 'preserve',
    customColors: parsed.custom_colors,
    stylePreset: parsed.style_preset || 'modern',
    generationMode: parsed.generation_mode || 'single',
    variantCount: parsed.variant_count || 1,
    whiteLabel: parsed.white_label || false,
    customBranding: parsed.custom_branding,
  };

  // Create project
  const projectId = generateProjectId();
  let project = await createProject(c.env.DB, {
    id: projectId,
    url: fullUrl,
    normalized_url: normalized,
    business_type: parsed.business_type,
  });

  // Process synchronously for reliability (avoids waitUntil timeout issues)
  try {
    const result = await processRedesignSync(c.env, project, options);
    return c.json({
      success: true,
      data: {
        id: result.project.id,
        status: result.project.status,
        preview_url: result.project.preview_url,
        screenshot_url: result.project.screenshot_url,
        performance_score: result.performanceScore,
        pages: result.pages,
        variants: result.variants,
      },
    });
  } catch (error) {
    // Update project with error
    await updateProject(c.env.DB, projectId, {
      status: 'failed',
      error_message: error instanceof Error ? error.message : 'Unknown error',
    });

    return c.json({
      success: false,
      error: error instanceof Error ? error.message : 'Processing failed',
      data: { id: projectId },
    }, 500);
  }
});

// Get project
app.get('/api/projects/:id', async (c) => {
  const id = c.req.param('id');
  const project = await getProject(c.env.DB, id);

  if (!project) {
    throw new NotFoundError('Project');
  }

  return c.json({
    success: true,
    data: project,
  });
});

// List projects
app.get('/api/projects', async (c) => {
  const params = ListProjectsSchema.parse({
    status: c.req.query('status'),
    limit: c.req.query('limit'),
    offset: c.req.query('offset'),
  });

  const result = await listProjects(c.env.DB, params);

  return c.json({
    success: true,
    data: result.projects,
    meta: {
      total: result.total,
      limit: params.limit,
      offset: params.offset,
    },
  });
});

// Delete project
app.delete('/api/projects/:id', async (c) => {
  const id = c.req.param('id');
  const project = await getProject(c.env.DB, id);

  if (!project) {
    throw new NotFoundError('Project');
  }

  // Cleanup resources
  if (project.screenshot_key) {
    await deleteScreenshot(c.env.ASSETS, project.screenshot_key);
  }

  if (project.pages_project) {
    try {
      await deletePages(
        c.env.CF_ACCOUNT_ID || '30889833b758289ed11d528faad9b6fb',
        c.env.CF_API_TOKEN || '',
        project.pages_project
      );
    } catch (e) {
      console.error('Failed to delete Pages project:', e);
    }
  }

  await deleteProject(c.env.DB, id);

  return c.json({ success: true });
});

// Preview generated HTML directly
app.get('/preview/:id', async (c) => {
  const id = c.req.param('id');
  const project = await getProject(c.env.DB, id);

  if (!project) {
    return c.text('Project not found', 404);
  }

  if (!project.generated_html) {
    return c.text('HTML not yet generated', 400);
  }

  return c.html(project.generated_html);
});

// Download generated HTML
app.get('/api/projects/:id/download', async (c) => {
  const id = c.req.param('id');
  const project = await getProject(c.env.DB, id);

  if (!project) {
    throw new NotFoundError('Project');
  }

  if (!project.generated_html) {
    return c.json({ success: false, error: 'HTML not yet generated' }, 400);
  }

  return new Response(project.generated_html, {
    headers: {
      'Content-Type': 'text/html',
      'Content-Disposition': `attachment; filename="redesign-${id}.html"`,
    },
  });
});

// Get performance score for a project
app.get('/api/projects/:id/score', async (c) => {
  const id = c.req.param('id');
  const project = await getProject(c.env.DB, id);

  if (!project) {
    throw new NotFoundError('Project');
  }

  if (!project.generated_html) {
    return c.json({ success: false, error: 'HTML not yet generated' }, 400);
  }

  const score = calculatePerformanceScore(project.generated_html);
  return c.json({ success: true, score });
});

// Preview multi-page project pages
app.get('/preview/:id/:filename', async (c) => {
  const id = c.req.param('id');
  const filename = c.req.param('filename');

  // Try to get from KV cache
  const pageHtml = await c.env.CACHE.get(`${id}:${filename}`);

  if (pageHtml) {
    return c.html(pageHtml);
  }

  // Fallback to main project
  const project = await getProject(c.env.DB, id);
  if (!project) {
    return c.text('Project not found', 404);
  }

  if (!project.generated_html) {
    return c.text('HTML not yet generated', 400);
  }

  return c.html(project.generated_html);
});

// Select a variant as the main design
app.post('/api/projects/:id/select-variant', async (c) => {
  const id = c.req.param('id');
  const body = await c.req.json();
  const { variant_id } = body;

  const project = await getProject(c.env.DB, id);
  if (!project) {
    throw new NotFoundError('Project');
  }

  if (variant_id && variant_id !== 'main') {
    // Get variant HTML from cache
    const variantHtml = await c.env.CACHE.get(`${id}:${variant_id}`);
    if (variantHtml) {
      // Update project with variant HTML
      await updateProject(c.env.DB, id, {
        generated_html: variantHtml,
        updated_at: new Date().toISOString(),
      });
    }
  }

  return c.json({ success: true });
});

// Download as ZIP (HTML + CSS + assets)
app.get('/api/projects/:id/download-zip', async (c) => {
  const id = c.req.param('id');
  const project = await getProject(c.env.DB, id);

  if (!project) {
    throw new NotFoundError('Project');
  }

  if (!project.generated_html) {
    return c.json({ success: false, error: 'HTML not yet generated' }, 400);
  }

  // For now, return a simple structure (ZIP creation would need a library)
  // This returns a JSON manifest that the client can use to create a ZIP
  const files = [
    { filename: 'index.html', content: project.generated_html },
  ];

  // Check for multi-page content
  const pageKeys = await c.env.CACHE.list({ prefix: `${id}:` });
  for (const key of pageKeys.keys) {
    const filename = key.name.replace(`${id}:`, '');
    if (filename.endsWith('.html') && filename !== 'index.html') {
      const content = await c.env.CACHE.get(key.name);
      if (content) {
        files.push({ filename, content });
      }
    }
  }

  return c.json({
    success: true,
    files,
    readme: `# ${project.url} Redesign\n\nGenerated by ReDesign.ai\n\n## Files\n${files.map(f => `- ${f.filename}`).join('\n')}\n`,
  });
});

// AI Chat endpoint for refinements
app.post('/api/chat', async (c) => {
  const body = await c.req.json();
  const { project_id, message } = body;

  if (!project_id || !message) {
    return c.json({ success: false, error: 'Missing project_id or message' }, 400);
  }

  const project = await getProject(c.env.DB, project_id);
  if (!project) {
    throw new NotFoundError('Project');
  }

  if (!project.generated_html) {
    return c.json({ success: false, error: 'No HTML to refine yet' }, 400);
  }

  try {
    const result = await processChat(c.env.OPENROUTER_API_KEY, {
      projectId: project_id,
      message,
      currentHtml: project.generated_html,
      analysisJson: project.analysis_json || undefined,
    });

    // If there's updated HTML, save it
    if (result.updatedHtml) {
      await updateProject(c.env.DB, project_id, {
        generated_html: result.updatedHtml,
        updated_at: new Date().toISOString(),
      });
    }

    return c.json({
      success: true,
      reply: result.reply,
      updated: !!result.updatedHtml,
      changes: result.changes,
    });
  } catch (error) {
    console.error('Chat error:', error);
    return c.json({
      success: false,
      error: error instanceof Error ? error.message : 'Chat failed',
    }, 500);
  }
});

// Regenerate project
app.post('/api/projects/:id/regen', async (c) => {
  const id = c.req.param('id');
  const project = await getProject(c.env.DB, id);

  if (!project) {
    throw new NotFoundError('Project');
  }

  // Reset status and reprocess
  await updateProject(c.env.DB, id, {
    status: 'pending',
    error_message: null,
    generated_html: null,
    validation_passed: 0,
    preview_url: null,
  });

  const updatedProject = await getProject(c.env.DB, id);
  if (updatedProject) {
    c.executionCtx.waitUntil(processRedesign(c.env, updatedProject));
  }

  return c.json({
    success: true,
    data: { id, status: 'pending' },
  });
});

// Extended result from processing
interface ProcessingResult {
  project: Project;
  performanceScore: PerformanceScore;
  pages?: Array<{ type: string; filename: string; title: string; html: string }>;
  variants?: DesignVariant[];
}

/**
 * Synchronous processing pipeline - returns updated project with scores
 */
async function processRedesignSync(
  env: Bindings,
  project: Project,
  options: RedesignOptions
): Promise<ProcessingResult> {
  const { id, url, business_type } = project;
  const { imageMode, upscaleImages, colorMode, customColors, stylePreset, generationMode, variantCount, whiteLabel, customBranding } = options;

  // Build white-label options for generator
  const whiteLabelOptions = whiteLabel ? {
    enabled: true,
    companyName: customBranding?.company_name,
    logoUrl: customBranding?.logo_url,
  } : undefined;

  // Step 1: Screenshot
  await updateProject(env.DB, id, { status: 'screenshotting' });
  const screenshot = await captureScreenshot(env, url);
  const { key, url: screenshotUrl } = await storeScreenshot(
    env.ASSETS,
    id,
    screenshot
  );
  await updateProject(env.DB, id, {
    screenshot_key: key,
    screenshot_url: screenshotUrl,
  });

  // Step 2: Scrape (crawls internal links for comprehensive content)
  await updateProject(env.DB, id, { status: 'scraping' });
  let scrapedContent: string | undefined;
  let branding: {
    logos: string[];
    favicon: string | null;
    colors: string[];
    fonts: string[];
    socialLinks: Record<string, string>;
    images: Array<{ url: string; type: 'logo' | 'hero' | 'product' | 'team' | 'general'; alt?: string }>;
  } | undefined;

  try {
    const scrapeResult = await scrapeWebsite(url);
    scrapedContent = scrapeResult.allContent;
    branding = scrapeResult.branding;
    console.log(`Scraped ${scrapeResult.pages.length} pages from website`);
    console.log(`Branding: ${branding.logos.length} logos, ${branding.colors.length} colors, ${branding.fonts.length} fonts, ${branding.images.length} images`);
  } catch (e) {
    console.warn('Scraping failed, continuing with screenshot only:', e);
  }

  // Step 3: Analyze (pass branding to preserve brand identity)
  await updateProject(env.DB, id, { status: 'analyzing' });
  const screenshotBase64 = arrayBufferToBase64(screenshot.buffer);
  let analysis = await analyzeWebsite(
    env.OPENROUTER_API_KEY,
    screenshotBase64,
    business_type as any,
    scrapedContent,
    screenshot.contentType,
    branding
  );

  // Apply color mode overrides
  if (colorMode === 'custom' && customColors) {
    if (customColors.primary) analysis.redesignBrief.primaryColor = customColors.primary;
    if (customColors.secondary) analysis.redesignBrief.secondaryColor = customColors.secondary;
    if (customColors.accent) analysis.redesignBrief.accentColor = customColors.accent;
  }
  // For 'ai_suggested', let the AI choose (default behavior)
  // For 'preserve', the analysis already tries to preserve original colors

  // Add style preset to analysis for generation
  (analysis as any).stylePreset = stylePreset;

  await updateProject(env.DB, id, {
    analysis_json: JSON.stringify(analysis),
  });

  // Step 3.5: Generate SVG assets using Kimi K2.5
  let generatedAssets: GeneratedAssets | undefined;
  try {
    console.log('Generating SVG assets with Kimi K2.5...');
    const assetNeeds = determineAssetNeeds(analysis);

    // If we have a logo from scraping, use it as reference
    if (branding?.logos?.[0]) {
      assetNeeds.logoReferenceImage = branding.logos[0];
    }

    generatedAssets = await generateAssets(env.OPENROUTER_API_KEY, analysis, assetNeeds);

    // Store assets in R2
    const storedAssetKeys = await storeAssets(env.ASSETS, id, generatedAssets);
    console.log('Generated assets:', Object.keys(storedAssetKeys));

    // Attach assets to analysis for generator to use
    (analysis as any).generatedAssets = generatedAssets;
  } catch (e) {
    console.warn('Asset generation failed, continuing without:', e);
  }

  // Step 4: Process images based on image mode
  let processedImages: Array<{ url: string; type: string; alt?: string; upscaledUrl?: string }> = [];

  if (imageMode === 'original' || imageMode === 'mixed') {
    // Use original images from website
    processedImages = branding?.images || [];

    // For mixed mode, keep only logos from original
    if (imageMode === 'mixed') {
      processedImages = processedImages.filter(img => img.type === 'logo');
    }
  }

  if (imageMode === 'stock') {
    // Use curated stock images
    const stockImages = getCuratedStockImages(business_type);
    processedImages = [
      { url: stockImages.hero, type: 'hero' },
      { url: stockImages.team, type: 'team' },
      { url: stockImages.about, type: 'about' },
    ];
  }

  if ((imageMode === 'ai_generated' || imageMode === 'mixed') && env.REPLICATE_API_KEY) {
    // Generate AI images
    await updateProject(env.DB, id, { status: 'generating_images' as any });
    try {
      const imagesToGenerate = [
        { type: 'hero' as const, businessName: analysis.business.name, businessType: business_type, description: analysis.business.description },
        { type: 'about' as const, businessName: analysis.business.name, businessType: business_type },
        { type: 'product' as const, businessName: analysis.business.name, businessType: business_type, description: analysis.services[0] },
      ];

      const generatedImages = await generateImages(
        env.REPLICATE_API_KEY,
        imagesToGenerate,
        env.ASSETS,
        id
      );

      // Add generated images to processed images
      for (const gen of generatedImages) {
        processedImages.push({
          url: gen.url,
          type: gen.type,
        });
      }

      console.log(`Generated ${generatedImages.length} AI images`);
    } catch (e) {
      console.warn('Image generation failed, using fallback:', e);
      // Fallback to stock images
      const stockImages = getCuratedStockImages(business_type);
      processedImages.push(
        { url: stockImages.hero, type: 'hero' },
        { url: stockImages.team, type: 'team' },
      );
    }
  }

  // Step 5: Upscale images (optional)
  if (upscaleImages && env.REPLICATE_API_KEY && processedImages.length > 0) {
    await updateProject(env.DB, id, { status: 'upscaling' });
    try {
      const imagesToUpscale = processedImages.slice(0, 5).map(img => ({
        url: img.url,
        type: img.type as any,
      }));
      const upscaledResults = await upscaleImagesService(
        env.REPLICATE_API_KEY,
        imagesToUpscale,
        env.ASSETS,
        id
      );
      for (const up of upscaledResults) {
        const match = processedImages.find(img => img.url === up.originalUrl);
        if (match) {
          match.upscaledUrl = up.upscaledUrl;
        }
      }
      console.log(`Upscaled ${upscaledResults.length} images`);
    } catch (e) {
      console.warn('Image upscaling failed:', e);
    }
  }

  // Step 6: Generate HTML (single page or multi-page)
  await updateProject(env.DB, id, { status: 'generating' });

  let html: string;
  let pages: Array<{ type: string; filename: string; title: string; html: string }> | undefined;
  let variants: DesignVariant[] | undefined;

  // Get scrape result for multi-page generation
  let scrapeResult: any;
  try {
    scrapeResult = await scrapeWebsite(url);
  } catch (e) {
    console.warn('Re-scraping failed:', e);
  }

  if (generationMode === 'multipage' && scrapeResult) {
    // Generate multi-page website
    const multiPageResult = await generateMultiPageSite(
      env.OPENROUTER_API_KEY,
      analysis,
      scrapeResult.pages,
      scrapeResult.siteStructure.pageTypes,
      scrapeResult.siteStructure.navigation,
      processedImages,
      whiteLabelOptions
    );
    pages = multiPageResult.pages;
    html = pages.find(p => p.type === 'home')?.html || pages[0]?.html || '';

    // Store all pages in KV for later retrieval
    for (const page of pages) {
      await env.CACHE.put(`${id}:${page.filename}`, page.html, { expirationTtl: 86400 * 7 });
    }
  } else {
    // Single page generation - use template-based approach for better quality
    try {
      // Template-based generation: uses pre-built HTML templates with AI-generated content
      // This produces more reliable, validated output than from-scratch generation
      console.log(`Using template-based generation for style: ${stylePreset}`);
      html = await generateFromTemplate(
        env.OPENROUTER_API_KEY,
        analysis,
        processedImages.map(img => ({
          url: img.url,
          type: img.type as 'logo' | 'hero' | 'product' | 'team' | 'general',
          alt: img.alt,
          upscaledUrl: img.upscaledUrl,
        })),
        stylePreset
      );
    } catch (templateError) {
      // Fallback to traditional AI generation if template fails
      console.warn('Template generation failed, falling back to AI generation:', templateError);
      html = await generateHtml(env.OPENROUTER_API_KEY, analysis, processedImages, whiteLabelOptions);
    }
  }

  // Generate A/B variants if requested
  if (variantCount > 1) {
    variants = [{ id: 'main', name: 'Variant A', html, stylePreset }];

    // Generate additional variants with different styles
    const alternateStyles = StylePresets.filter(s => s !== stylePreset).slice(0, variantCount - 1);
    for (let i = 0; i < alternateStyles.length; i++) {
      const altStyle = alternateStyles[i];
      (analysis as any).stylePreset = altStyle;

      // Use template-based generation for variants too
      let variantHtml: string;
      try {
        variantHtml = await generateFromTemplate(
          env.OPENROUTER_API_KEY,
          analysis,
          processedImages.map(img => ({
            url: img.url,
            type: img.type as 'logo' | 'hero' | 'product' | 'team' | 'general',
            alt: img.alt,
            upscaledUrl: img.upscaledUrl,
          })),
          altStyle
        );
      } catch {
        // Fallback to AI generation
        variantHtml = await generateHtml(env.OPENROUTER_API_KEY, analysis, processedImages, whiteLabelOptions);
      }

      variants.push({
        id: `variant-${i + 1}`,
        name: `Variant ${String.fromCharCode(66 + i)}`,
        html: variantHtml,
        stylePreset: altStyle,
      });
      // Store variant
      await env.CACHE.put(`${id}:variant-${i + 1}`, variantHtml, { expirationTtl: 86400 * 7 });
    }
    // Restore original style
    (analysis as any).stylePreset = stylePreset;
  }

  await updateProject(env.DB, id, { generated_html: html });

  // Step 7: Validate and calculate performance score
  await updateProject(env.DB, id, { status: 'validating' });

  // Text-based validation
  const validation = validateHtml(html, analysis);
  const performanceScore = calculatePerformanceScore(html);

  // Log validation results
  console.log('Validation:', validation.passed ? 'PASSED' : 'FAILED');
  if (validation.errors.length > 0) {
    console.log('Errors:', validation.errors);
  }
  if (validation.warnings.length > 0) {
    console.log('Warnings:', validation.warnings);
  }

  // Note: Visual validation with Kimi K2.5 can be added here
  // by rendering the HTML and calling validateWithVision()

  await updateProject(env.DB, id, {
    validation_passed: validation.passed ? 1 : 0,
    validation_errors: JSON.stringify({
      errors: validation.errors,
      warnings: validation.warnings,
    }),
  });

  // Step 8: Use direct preview
  const previewUrl = `/preview/${id}`;

  // Step 9: Complete
  const completedProject = await updateProject(env.DB, id, {
    status: 'completed',
    preview_url: previewUrl,
    completed_at: new Date().toISOString(),
  });

  return {
    project: completedProject || project,
    performanceScore,
    pages,
    variants,
  };
}

/**
 * Main processing pipeline (legacy - for background processing)
 */
async function processRedesign(env: Bindings, project: Project): Promise<void> {
  const defaultOptions: RedesignOptions = {
    imageMode: 'original',
    upscaleImages: false,
    colorMode: 'preserve',
    stylePreset: 'modern',
    generationMode: 'single',
    variantCount: 1,
    whiteLabel: false,
    customBranding: undefined,
  };

  try {
    await processRedesignSync(env, project, defaultOptions);
  } catch (error) {
    console.error(`Processing failed for ${project.id}:`, error);
    await updateProject(env.DB, project.id, {
      status: 'failed',
      error_message: error instanceof Error ? error.message : 'Unknown error',
    });
  }
}

/**
 * Convert ArrayBuffer to base64
 */
function arrayBufferToBase64(buffer: ArrayBuffer): string {
  const bytes = new Uint8Array(buffer);
  let binary = '';
  for (let i = 0; i < bytes.byteLength; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

// Add missing env types
declare module './types' {
  interface Bindings {
    CF_API_TOKEN?: string;
    CF_ACCOUNT_ID?: string;
  }
}

export default app;
