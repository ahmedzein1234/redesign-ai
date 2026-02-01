# ReDesign.ai Enhancement Plan

## Overview
Transform ReDesign.ai into the ultimate AI-powered website enhancement tool with multiple AI models, user customization options, and interactive AI chat.

---

## Required API Keys & Subscriptions

### Already Have
| Service | Status | Used For |
|---------|--------|----------|
| OpenRouter | ✅ Active | Claude/Gemini for analysis & generation |
| Cloudflare | ✅ Active | Hosting, D1, R2, Workers |

### Need to Add
| Service | Cost | Used For | Priority |
|---------|------|----------|----------|
| **Replicate** | ~$0.002-0.01/image | Image upscaling (Real-ESRGAN), AI image generation | HIGH |
| **Hugging Face** | Free tier available | Alternative models, embeddings, specialized tasks | MEDIUM |
| **Unsplash API** | Free (50 req/hr) | Better stock image search | LOW |

### Recommended OpenRouter Models
```
Analysis:     google/gemini-2.0-flash-001 (fast, vision)
Generation:   anthropic/claude-3.5-sonnet (best HTML quality)
Chat:         anthropic/claude-3-haiku (fast, cheap for chat)
Fallback:     meta-llama/llama-3.1-70b-instruct (free tier)
```

---

## Phase 1: Enhanced User Options UI

### 1.1 New Form Fields
```
┌─────────────────────────────────────────────────────────┐
│  ReDesign.ai - AI Website Enhancer                      │
├─────────────────────────────────────────────────────────┤
│  Website URL: [________________________]                │
│                                                         │
│  Business Type: [Dropdown ▼]                            │
│                                                         │
│  ═══ IMAGE OPTIONS ═══                                  │
│  ○ Use original website images                          │
│  ○ Replace with AI-generated images                     │
│  ○ Replace with curated stock photos                    │
│  ○ Mix: Keep logos, replace others                      │
│                                                         │
│  ☐ Upscale images (2x AI enhancement)                   │
│                                                         │
│  ═══ COLOR SCHEME ═══                                   │
│  ○ Preserve original brand colors                       │
│  ○ Modern refresh (AI suggested)                        │
│  ○ Custom palette:                                      │
│    Primary:   [#______] [picker]                        │
│    Secondary: [#______] [picker]                        │
│    Accent:    [#______] [picker]                        │
│                                                         │
│  ═══ STYLE PRESET ═══                                   │
│  [Dropdown: Modern / Minimalist / Bold / Corporate /    │
│   Creative / Healthcare / Tech / Luxury]                │
│                                                         │
│  [        Generate Redesign        ]                    │
└─────────────────────────────────────────────────────────┘
```

### 1.2 API Request Schema Update
```typescript
interface RedesignRequest {
  url: string;
  business_type: BusinessType;

  // Image options
  image_mode: 'original' | 'ai_generated' | 'stock' | 'mixed';
  upscale_images: boolean;

  // Color options
  color_mode: 'preserve' | 'ai_suggested' | 'custom';
  custom_colors?: {
    primary?: string;
    secondary?: string;
    accent?: string;
  };

  // Style preset
  style_preset?: 'modern' | 'minimalist' | 'bold' | 'corporate' |
                 'creative' | 'healthcare' | 'tech' | 'luxury';
}
```

---

## Phase 2: AI Image Generation Service

### 2.1 Replicate Integration (Primary)
```typescript
// Models to use:
const REPLICATE_MODELS = {
  // Image generation
  sdxl: 'stability-ai/sdxl',
  flux: 'black-forest-labs/flux-schnell', // Fast

  // Image upscaling
  esrgan: 'nightmareai/real-esrgan',

  // Background removal
  removeBg: 'cjwbw/rembg',
};
```

### 2.2 Hugging Face Integration (Fallback/Free)
```typescript
const HF_MODELS = {
  imageGen: 'stabilityai/stable-diffusion-xl-base-1.0',
  upscale: 'caidas/swin2SR',
};
```

### 2.3 Image Generation Workflow
```
1. Analyze original website → Extract image contexts
2. Generate prompts for each image type:
   - Hero: "Professional hero image for [business], modern, high quality"
   - Product: "Product photography, [product name], clean background"
   - Team: "Professional team photo, diverse, office setting"
3. Generate images via Replicate/HF
4. Store in R2 bucket
5. Use in generated HTML
```

---

## Phase 3: AI Chat Integration

### 3.1 Chat Widget Component
```
┌─────────────────────────────────────┐
│ 💬 ReDesign AI Assistant            │
├─────────────────────────────────────┤
│                                     │
│  [AI]: Hi! I can help you customize │
│  your redesign. What would you like │
│  to change?                         │
│                                     │
│  [User]: Make the hero section more │
│  dramatic with a darker background  │
│                                     │
│  [AI]: I'll update the hero with a  │
│  dark gradient. Here's the preview: │
│  [Preview thumbnail]                │
│  Apply this change? [Yes] [No]      │
│                                     │
├─────────────────────────────────────┤
│ [Type your message...        ] [⏎]  │
└─────────────────────────────────────┘
```

### 3.2 Chat Capabilities
- **Refinement requests**: "Make it more modern", "Change the font"
- **Color adjustments**: "Use blue instead of green"
- **Section modifications**: "Add a testimonials section"
- **Image requests**: "Generate a new hero image with mountains"
- **Layout changes**: "Make it single column on mobile"
- **Content edits**: "Update the tagline to..."

### 3.3 Chat API Endpoint
```
POST /api/chat
{
  "project_id": "rd_xxx",
  "message": "Make the buttons rounder",
  "context": {
    "current_html": "...",
    "analysis": {...}
  }
}

Response:
{
  "reply": "I've made the buttons fully rounded...",
  "updated_html": "...",
  "changes": ["Modified button border-radius to rounded-full"]
}
```

---

## Phase 4: Multi-Model Architecture

### 4.1 Model Router
```typescript
interface ModelConfig {
  provider: 'openrouter' | 'replicate' | 'huggingface';
  model: string;
  purpose: 'analysis' | 'generation' | 'chat' | 'image' | 'upscale';
  fallback?: ModelConfig;
}

const MODEL_ROUTING = {
  analysis: {
    primary: { provider: 'openrouter', model: 'google/gemini-2.0-flash-001' },
    fallback: { provider: 'openrouter', model: 'meta-llama/llama-3.1-70b-instruct' }
  },
  generation: {
    primary: { provider: 'openrouter', model: 'anthropic/claude-3.5-sonnet' },
    fallback: { provider: 'openrouter', model: 'google/gemini-2.0-flash-001' }
  },
  chat: {
    primary: { provider: 'openrouter', model: 'anthropic/claude-3-haiku' },
    fallback: { provider: 'huggingface', model: 'meta-llama/Llama-2-70b-chat-hf' }
  },
  imageGen: {
    primary: { provider: 'replicate', model: 'black-forest-labs/flux-schnell' },
    fallback: { provider: 'huggingface', model: 'stabilityai/stable-diffusion-xl-base-1.0' }
  },
  upscale: {
    primary: { provider: 'replicate', model: 'nightmareai/real-esrgan' },
    fallback: { provider: 'huggingface', model: 'caidas/swin2SR' }
  }
};
```

---

## Phase 5: Enhanced Preview & Editor

### 5.1 Live Preview with Controls
```
┌──────────────────────────────────────────────────────────────┐
│  [Desktop] [Tablet] [Mobile]     [Edit HTML] [Download] [🔗] │
├──────────────────────────────────────────────────────────────┤
│                                                              │
│  ┌────────────────────────────────────────────────────────┐  │
│  │                                                        │  │
│  │              LIVE PREVIEW IFRAME                       │  │
│  │                                                        │  │
│  │                                                        │  │
│  └────────────────────────────────────────────────────────┘  │
│                                                              │
│  Quick Actions:                                              │
│  [Regenerate Hero] [Change Colors] [Swap Images] [Add Chat] │
└──────────────────────────────────────────────────────────────┘
```

### 5.2 Visual Editor (Future)
- Click-to-edit text
- Drag-and-drop sections
- Real-time color picker
- Image replacement via click

---

## Implementation Order

### Week 1: User Options & Color Schemes
- [ ] Update form UI with all new options
- [ ] Update API schema for new parameters
- [ ] Implement color mode handling (preserve/AI/custom)
- [ ] Add style presets to generation prompt
- [ ] Test with various configurations

### Week 2: Image Generation & Stock Integration
- [ ] Create Replicate service for image generation
- [ ] Create Hugging Face service as fallback
- [ ] Implement image mode handling (original/AI/stock/mixed)
- [ ] Add Unsplash API for stock photos
- [ ] Update generation prompt for new images

### Week 3: AI Chat Integration
- [ ] Create chat API endpoint
- [ ] Implement chat UI widget
- [ ] Add streaming responses
- [ ] Implement HTML modification via chat
- [ ] Add change preview/confirmation

### Week 4: Multi-Model & Polish
- [ ] Implement model router with fallbacks
- [ ] Add usage tracking & cost estimation
- [ ] Enhanced preview controls
- [ ] Error handling improvements
- [ ] Performance optimization

---

## File Structure After Enhancement

```
redesign-ai/
├── src/
│   ├── index.ts                    # Main app
│   ├── types.ts                    # Updated types
│   ├── services/
│   │   ├── screenshot.ts           # Existing
│   │   ├── scraper.ts              # Existing (enhanced)
│   │   ├── analyzer.ts             # Existing
│   │   ├── generator.ts            # Existing (enhanced)
│   │   ├── validator.ts            # Existing
│   │   ├── deployer.ts             # Existing
│   │   ├── upscaler.ts             # Existing
│   │   ├── image-generator.ts      # NEW: AI image generation
│   │   ├── stock-images.ts         # NEW: Unsplash integration
│   │   ├── chat.ts                 # NEW: Chat service
│   │   └── model-router.ts         # NEW: Multi-model routing
│   ├── prompts/
│   │   ├── analysis.ts             # Existing
│   │   ├── generation.ts           # Existing (enhanced)
│   │   ├── chat.ts                 # NEW: Chat prompts
│   │   └── image-prompts.ts        # NEW: Image generation prompts
│   ├── templates/
│   │   ├── form.ts                 # Enhanced with options
│   │   ├── preview.ts              # NEW: Preview page
│   │   └── chat-widget.ts          # NEW: Chat widget HTML
│   └── utils/
│       ├── colors.ts               # NEW: Color utilities
│       └── ...
├── wrangler.toml                   # Add new secrets
└── ENHANCEMENT_PLAN.md             # This file
```

---

## Environment Variables Needed

```toml
# wrangler.toml secrets to add:
[vars]
ENVIRONMENT = "production"

# Secrets (run: wrangler secret put <NAME>)
# OPENROUTER_API_KEY     - Already set
# REPLICATE_API_KEY      - Need to add
# HUGGINGFACE_API_KEY    - Need to add (free)
# UNSPLASH_ACCESS_KEY    - Need to add (free)
```

---

## Cost Estimation (Per Redesign)

| Component | Cost | Notes |
|-----------|------|-------|
| Screenshot | Free | Cloudflare Browser |
| Analysis (Gemini Flash) | ~$0.001 | Very cheap |
| Generation (Claude 3.5) | ~$0.02 | Main cost |
| Chat (Haiku) | ~$0.001/msg | Per message |
| Image Upscaling | ~$0.01/image | 5 images = $0.05 |
| AI Image Gen | ~$0.02/image | If selected |
| **Total (basic)** | **~$0.03** | No image gen |
| **Total (full)** | **~$0.15** | With AI images |

---

## Quick Start Commands

```bash
# Add Replicate API key
wrangler secret put REPLICATE_API_KEY

# Add Hugging Face API key (free from huggingface.co)
wrangler secret put HUGGINGFACE_API_KEY

# Add Unsplash API key (free from unsplash.com/developers)
wrangler secret put UNSPLASH_ACCESS_KEY

# Deploy
wrangler deploy
```

---

## API Keys Registration Links

1. **Replicate**: https://replicate.com/account/api-tokens
   - Sign up, get API token
   - Pay-as-you-go pricing

2. **Hugging Face**: https://huggingface.co/settings/tokens
   - Free account
   - Create access token with "read" permission

3. **Unsplash**: https://unsplash.com/developers
   - Free account
   - Create application for API access

---

## Ready to Implement?

Once you have the Replicate API key, I'll start with:

1. **Phase 1**: Enhanced form UI with all options
2. **Phase 2**: Color scheme customization
3. **Phase 3**: Image mode handling
4. **Phase 4**: AI chat integration

Just say "go" when ready!
