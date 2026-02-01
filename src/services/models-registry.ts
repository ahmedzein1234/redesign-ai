/**
 * Models Registry Service
 * Unified model configuration and routing
 */

import {
  getPrimaryModelForPurpose,
  getModelsForPurpose,
  getAllModels,
  getModelFallbackChain,
  setModelAsPrimary,
  updateModel,
  createModel,
  type Model,
} from '../db/skills-queries';

export type ModelPurpose = 'analysis' | 'generation' | 'image' | 'content' | 'validation';

export interface ModelConfig {
  id: string;
  provider: string;
  modelId: string;
  displayName: string;
  purpose: ModelPurpose;
  costPer1kTokens: number | null;
  costPerImage: number | null;
  maxTokens: number | null;
  temperatureDefault: number;
  isPrimary: boolean;
  fallbackModelId: string | null;
  isActive: boolean;
}

export interface ModelRequest {
  purpose: ModelPurpose;
  preferFast?: boolean;
  preferCheap?: boolean;
  requireCapability?: string;
}

// Default models (fallback when DB is unavailable)
const DEFAULT_MODELS: Record<ModelPurpose, ModelConfig> = {
  analysis: {
    id: 'default_analysis',
    provider: 'openrouter',
    modelId: 'google/gemini-2.0-flash-001',
    displayName: 'Gemini 2.0 Flash',
    purpose: 'analysis',
    costPer1kTokens: 0.0001,
    costPerImage: null,
    maxTokens: 8192,
    temperatureDefault: 0.4,
    isPrimary: true,
    fallbackModelId: null,
    isActive: true,
  },
  generation: {
    id: 'default_generation',
    provider: 'openrouter',
    modelId: 'google/gemini-2.0-flash-001',
    displayName: 'Gemini 2.0 Flash',
    purpose: 'generation',
    costPer1kTokens: 0.0001,
    costPerImage: null,
    maxTokens: 16000,
    temperatureDefault: 0.4,
    isPrimary: true,
    fallbackModelId: null,
    isActive: true,
  },
  content: {
    id: 'default_content',
    provider: 'openrouter',
    modelId: 'google/gemini-2.0-flash-001',
    displayName: 'Gemini 2.0 Flash',
    purpose: 'content',
    costPer1kTokens: 0.0001,
    costPerImage: null,
    maxTokens: 4096,
    temperatureDefault: 0.7,
    isPrimary: true,
    fallbackModelId: null,
    isActive: true,
  },
  image: {
    id: 'default_image',
    provider: 'google',
    modelId: 'gemini-2.0-flash-exp-image-generation',
    displayName: 'Nano Banana Pro',
    purpose: 'image',
    costPer1kTokens: null,
    costPerImage: 0.05,
    maxTokens: null,
    temperatureDefault: 0.7,
    isPrimary: true,
    fallbackModelId: null,
    isActive: true,
  },
  validation: {
    id: 'default_validation',
    provider: 'openrouter',
    modelId: 'moonshotai/kimi-k2.5',
    displayName: 'Kimi K2.5',
    purpose: 'validation',
    costPer1kTokens: 0.0005,
    costPerImage: null,
    maxTokens: 8192,
    temperatureDefault: 0.3,
    isPrimary: true,
    fallbackModelId: null,
    isActive: true,
  },
};

export class ModelsRegistry {
  private db: D1Database;
  private modelCache: Map<string, { models: ModelConfig[]; timestamp: number }> = new Map();
  private readonly CACHE_TTL = 5 * 60 * 1000; // 5 minutes

  constructor(db: D1Database) {
    this.db = db;
  }

  /**
   * Convert database model to ModelConfig
   */
  private toModelConfig(model: Model): ModelConfig {
    return {
      id: model.id,
      provider: model.provider,
      modelId: model.model_id,
      displayName: model.display_name,
      purpose: model.purpose as ModelPurpose,
      costPer1kTokens: model.cost_per_1k_tokens,
      costPerImage: model.cost_per_image,
      maxTokens: model.max_tokens,
      temperatureDefault: model.temperature_default,
      isPrimary: model.is_primary === 1,
      fallbackModelId: model.fallback_model_id,
      isActive: model.is_active === 1,
    };
  }

  /**
   * Get the primary model for a purpose
   */
  async getModelForPurpose(purpose: ModelPurpose): Promise<ModelConfig> {
    try {
      const model = await getPrimaryModelForPurpose(this.db, purpose);
      if (model) {
        return this.toModelConfig(model);
      }
    } catch (e) {
      console.warn(`Failed to get model for purpose ${purpose}:`, e);
    }

    // Fallback to default
    return DEFAULT_MODELS[purpose];
  }

  /**
   * Get all models for a purpose
   */
  async getModelsForPurpose(purpose: ModelPurpose): Promise<ModelConfig[]> {
    // Check cache
    const cached = this.modelCache.get(purpose);
    if (cached && Date.now() - cached.timestamp < this.CACHE_TTL) {
      return cached.models;
    }

    try {
      const models = await getModelsForPurpose(this.db, purpose);
      const configs = models.map(m => this.toModelConfig(m));

      // Cache the result
      this.modelCache.set(purpose, { models: configs, timestamp: Date.now() });

      return configs.length > 0 ? configs : [DEFAULT_MODELS[purpose]];
    } catch (e) {
      console.warn(`Failed to get models for purpose ${purpose}:`, e);
      return [DEFAULT_MODELS[purpose]];
    }
  }

  /**
   * Get all active models
   */
  async getAllModels(): Promise<ModelConfig[]> {
    try {
      const models = await getAllModels(this.db);
      return models.map(m => this.toModelConfig(m));
    } catch (e) {
      console.warn('Failed to get all models:', e);
      return Object.values(DEFAULT_MODELS);
    }
  }

  /**
   * Route a request to the best model
   */
  async routeRequest(request: ModelRequest): Promise<ModelConfig> {
    const models = await this.getModelsForPurpose(request.purpose);

    if (models.length === 0) {
      return DEFAULT_MODELS[request.purpose];
    }

    // If preferFast, prefer models with lower latency (Gemini Flash)
    if (request.preferFast) {
      const fastModel = models.find(m =>
        m.modelId.includes('flash') || m.modelId.includes('schnell')
      );
      if (fastModel) return fastModel;
    }

    // If preferCheap, sort by cost
    if (request.preferCheap) {
      const sortedByCost = [...models].sort((a, b) => {
        const costA = a.costPer1kTokens ?? a.costPerImage ?? Infinity;
        const costB = b.costPer1kTokens ?? b.costPerImage ?? Infinity;
        return costA - costB;
      });
      return sortedByCost[0];
    }

    // Return primary model
    return models.find(m => m.isPrimary) || models[0];
  }

  /**
   * Get fallback chain for a model
   */
  async getFallbackChain(modelId: string): Promise<ModelConfig[]> {
    try {
      const models = await getModelFallbackChain(this.db, modelId);
      return models.map(m => this.toModelConfig(m));
    } catch (e) {
      console.warn(`Failed to get fallback chain for ${modelId}:`, e);
      return [];
    }
  }

  /**
   * Set a model as primary for its purpose
   */
  async setPrimary(modelId: string): Promise<ModelConfig | null> {
    try {
      const model = await setModelAsPrimary(this.db, modelId);
      if (model) {
        // Invalidate cache
        this.modelCache.delete(model.purpose);
        return this.toModelConfig(model);
      }
    } catch (e) {
      console.warn(`Failed to set model ${modelId} as primary:`, e);
    }
    return null;
  }

  /**
   * Update model configuration
   */
  async updateModel(
    modelId: string,
    updates: Partial<{
      displayName: string;
      costPer1kTokens: number;
      costPerImage: number;
      maxTokens: number;
      temperatureDefault: number;
      fallbackModelId: string;
      isActive: boolean;
    }>
  ): Promise<ModelConfig | null> {
    try {
      const model = await updateModel(this.db, modelId, {
        display_name: updates.displayName,
        cost_per_1k_tokens: updates.costPer1kTokens,
        cost_per_image: updates.costPerImage,
        max_tokens: updates.maxTokens,
        temperature_default: updates.temperatureDefault,
        fallback_model_id: updates.fallbackModelId,
        is_active: updates.isActive ? 1 : 0,
      });

      if (model) {
        // Invalidate cache
        this.modelCache.delete(model.purpose);
        return this.toModelConfig(model);
      }
    } catch (e) {
      console.warn(`Failed to update model ${modelId}:`, e);
    }
    return null;
  }

  /**
   * Create a new model
   */
  async createModel(model: {
    provider: string;
    modelId: string;
    displayName: string;
    purpose: ModelPurpose;
    costPer1kTokens?: number;
    costPerImage?: number;
    maxTokens?: number;
    temperatureDefault?: number;
    isPrimary?: boolean;
    fallbackModelId?: string;
  }): Promise<ModelConfig | null> {
    try {
      const created = await createModel(this.db, {
        provider: model.provider,
        model_id: model.modelId,
        display_name: model.displayName,
        purpose: model.purpose,
        cost_per_1k_tokens: model.costPer1kTokens,
        cost_per_image: model.costPerImage,
        max_tokens: model.maxTokens,
        temperature_default: model.temperatureDefault,
        is_primary: model.isPrimary ? 1 : 0,
        fallback_model_id: model.fallbackModelId,
      });

      if (created) {
        // Invalidate cache
        this.modelCache.delete(model.purpose);
        return this.toModelConfig(created);
      }
    } catch (e) {
      console.warn('Failed to create model:', e);
    }
    return null;
  }

  /**
   * Get OpenRouter API URL and headers
   */
  getOpenRouterConfig(model: ModelConfig): {
    url: string;
    headers: Record<string, string>;
  } {
    return {
      url: 'https://openrouter.ai/api/v1/chat/completions',
      headers: {
        'Content-Type': 'application/json',
        'HTTP-Referer': 'https://redesign.ai',
        'X-Title': 'ReDesign.ai',
      },
    };
  }

  /**
   * Get Google API URL for image generation
   */
  getGoogleImageConfig(): {
    url: string;
  } {
    return {
      url: 'https://generativelanguage.googleapis.com/v1beta/openai/images/generations',
    };
  }

  /**
   * Get Replicate API URL
   */
  getReplicateConfig(): {
    url: string;
  } {
    return {
      url: 'https://api.replicate.com/v1/predictions',
    };
  }

  /**
   * Invalidate all caches
   */
  invalidateCache(): void {
    this.modelCache.clear();
  }

  /**
   * Get estimated cost for a request
   */
  estimateCost(
    model: ModelConfig,
    inputTokens: number,
    outputTokens: number = 0,
    imageCount: number = 0
  ): number {
    let cost = 0;

    if (model.costPer1kTokens) {
      cost += ((inputTokens + outputTokens) / 1000) * model.costPer1kTokens;
    }

    if (model.costPerImage && imageCount > 0) {
      cost += imageCount * model.costPerImage;
    }

    return cost;
  }
}

/**
 * Create a ModelsRegistry instance
 */
export function createModelsRegistry(db: D1Database): ModelsRegistry {
  return new ModelsRegistry(db);
}
