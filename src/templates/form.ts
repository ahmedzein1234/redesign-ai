import { BusinessTypes, StylePresets } from '../types';

export function getFormHtml(): string {
  const businessOptions = BusinessTypes.map(
    (type) =>
      `<option value="${type}">${type.charAt(0).toUpperCase() + type.slice(1).replace('realestate', 'Real Estate')}</option>`
  ).join('\n              ');

  const styleOptions = StylePresets.map(
    (style) =>
      `<option value="${style}">${style.charAt(0).toUpperCase() + style.slice(1)}</option>`
  ).join('\n              ');

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>ReDesign.ai - AI Website Enhancer</title>
  <script src="https://cdn.tailwindcss.com"></script>
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap" rel="stylesheet">
  <script>
    tailwind.config = {
      theme: {
        extend: {
          fontFamily: { inter: ['Inter', 'sans-serif'] },
          colors: {
            brand: { 50: '#f5f3ff', 100: '#ede9fe', 500: '#8b5cf6', 600: '#7c3aed', 700: '#6d28d9' }
          }
        }
      }
    }
  </script>
  <style>
    body { font-family: 'Inter', sans-serif; }
    .gradient-bg { background: linear-gradient(135deg, #667eea 0%, #764ba2 50%, #f093fb 100%); }
    .glass { background: rgba(255,255,255,0.95); backdrop-filter: blur(10px); }
    .spinner { border: 3px solid rgba(255,255,255,0.3); border-radius: 50%; border-top: 3px solid white; width: 20px; height: 20px; animation: spin 1s linear infinite; }
    @keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }
    .color-input { -webkit-appearance: none; width: 40px; height: 40px; border: none; border-radius: 8px; cursor: pointer; }
    .color-input::-webkit-color-swatch-wrapper { padding: 0; }
    .color-input::-webkit-color-swatch { border: 2px solid #e5e7eb; border-radius: 6px; }
    .option-card { transition: all 0.2s; }
    .option-card:hover { transform: translateY(-2px); box-shadow: 0 4px 12px rgba(0,0,0,0.1); }
    .option-card.selected { border-color: #7c3aed; background: #f5f3ff; }
    /* Comparison slider */
    #comparison-slider { box-shadow: 0 0 10px rgba(0,0,0,0.3); }
    #comparison-slider:active { cursor: grabbing; }
    /* Device previews */
    .preview-desktop #preview-frame { width: 100%; transform: scale(1); }
    .preview-tablet #preview-frame { width: 768px; transform: scale(0.52); }
    .preview-mobile #preview-frame { width: 375px; transform: scale(0.52); }
    .preview-tablet, .preview-mobile { display: flex; justify-content: center; }
  </style>
</head>
<body class="min-h-screen bg-gray-50">
  <!-- Header -->
  <div class="gradient-bg py-12">
    <div class="max-w-4xl mx-auto px-4 text-center">
      <h1 class="text-4xl md:text-5xl font-bold text-white mb-3">ReDesign.ai</h1>
      <p class="text-xl text-white/90">Transform any website with AI-powered redesign</p>
    </div>
  </div>

  <!-- Main Form -->
  <div class="max-w-4xl mx-auto px-4 -mt-8">
    <div class="glass rounded-2xl shadow-2xl p-8">
      <form id="redesign-form" class="space-y-8">

        <!-- URL Input -->
        <div>
          <label for="url" class="block text-sm font-semibold text-gray-700 mb-2">Website URL</label>
          <input type="url" id="url" name="url" required placeholder="https://example.com"
            class="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-brand-500 focus:border-transparent transition text-lg" />
        </div>

        <!-- Two Column Layout -->
        <div class="grid md:grid-cols-2 gap-6">
          <!-- Business Type -->
          <div>
            <label for="business_type" class="block text-sm font-semibold text-gray-700 mb-2">Business Type</label>
            <select id="business_type" name="business_type"
              class="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-brand-500 focus:border-transparent transition">
              ${businessOptions}
            </select>
          </div>

          <!-- Style Preset -->
          <div>
            <label for="style_preset" class="block text-sm font-semibold text-gray-700 mb-2">Design Style</label>
            <select id="style_preset" name="style_preset"
              class="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-brand-500 focus:border-transparent transition">
              ${styleOptions}
            </select>
          </div>
        </div>

        <!-- Image Options -->
        <div>
          <label class="block text-sm font-semibold text-gray-700 mb-3">Image Options</label>
          <div class="grid grid-cols-2 md:grid-cols-4 gap-3">
            <label class="option-card selected cursor-pointer border-2 border-gray-200 rounded-xl p-4 text-center" data-value="original">
              <input type="radio" name="image_mode" value="original" checked class="sr-only">
              <div class="text-2xl mb-2">🖼️</div>
              <div class="font-medium text-sm">Original</div>
              <div class="text-xs text-gray-500">Keep website images</div>
            </label>
            <label class="option-card cursor-pointer border-2 border-gray-200 rounded-xl p-4 text-center" data-value="ai_generated">
              <input type="radio" name="image_mode" value="ai_generated" class="sr-only">
              <div class="text-2xl mb-2">🤖</div>
              <div class="font-medium text-sm">AI Generated</div>
              <div class="text-xs text-gray-500">Create new images</div>
            </label>
            <label class="option-card cursor-pointer border-2 border-gray-200 rounded-xl p-4 text-center" data-value="stock">
              <input type="radio" name="image_mode" value="stock" class="sr-only">
              <div class="text-2xl mb-2">📷</div>
              <div class="font-medium text-sm">Stock Photos</div>
              <div class="text-xs text-gray-500">Curated from Unsplash</div>
            </label>
            <label class="option-card cursor-pointer border-2 border-gray-200 rounded-xl p-4 text-center" data-value="mixed">
              <input type="radio" name="image_mode" value="mixed" class="sr-only">
              <div class="text-2xl mb-2">🔀</div>
              <div class="font-medium text-sm">Mixed</div>
              <div class="text-xs text-gray-500">Keep logos, replace rest</div>
            </label>
          </div>
          <div class="mt-3">
            <label class="flex items-center gap-2 cursor-pointer">
              <input type="checkbox" id="upscale_images" name="upscale_images"
                class="w-5 h-5 text-brand-600 rounded focus:ring-brand-500" />
              <span class="text-sm text-gray-700">
                <span class="font-medium">Upscale images</span>
                <span class="text-gray-500">- AI-powered 2x enhancement</span>
              </span>
            </label>
          </div>
        </div>

        <!-- Color Options -->
        <div>
          <label class="block text-sm font-semibold text-gray-700 mb-3">Color Scheme</label>
          <div class="grid grid-cols-1 md:grid-cols-3 gap-3">
            <label class="option-card selected cursor-pointer border-2 border-gray-200 rounded-xl p-4" data-value="preserve">
              <input type="radio" name="color_mode" value="preserve" checked class="sr-only">
              <div class="flex items-center gap-3">
                <div class="text-2xl">🎨</div>
                <div>
                  <div class="font-medium text-sm">Preserve Original</div>
                  <div class="text-xs text-gray-500">Keep brand colors</div>
                </div>
              </div>
            </label>
            <label class="option-card cursor-pointer border-2 border-gray-200 rounded-xl p-4" data-value="ai_suggested">
              <input type="radio" name="color_mode" value="ai_suggested" class="sr-only">
              <div class="flex items-center gap-3">
                <div class="text-2xl">✨</div>
                <div>
                  <div class="font-medium text-sm">AI Suggested</div>
                  <div class="text-xs text-gray-500">Modern refresh</div>
                </div>
              </div>
            </label>
            <label class="option-card cursor-pointer border-2 border-gray-200 rounded-xl p-4" data-value="custom">
              <input type="radio" name="color_mode" value="custom" class="sr-only">
              <div class="flex items-center gap-3">
                <div class="text-2xl">🖌️</div>
                <div>
                  <div class="font-medium text-sm">Custom Palette</div>
                  <div class="text-xs text-gray-500">Choose your colors</div>
                </div>
              </div>
            </label>
          </div>

          <!-- Custom Color Pickers (hidden by default) -->
          <div id="custom-colors" class="hidden mt-4 p-4 bg-gray-50 rounded-xl">
            <div class="grid grid-cols-3 gap-4">
              <div>
                <label class="block text-xs font-medium text-gray-600 mb-2">Primary</label>
                <div class="flex items-center gap-2">
                  <input type="color" id="color_primary" value="#7c3aed" class="color-input">
                  <input type="text" id="color_primary_hex" value="#7c3aed"
                    class="flex-1 px-3 py-2 text-sm border border-gray-300 rounded-lg font-mono">
                </div>
              </div>
              <div>
                <label class="block text-xs font-medium text-gray-600 mb-2">Secondary</label>
                <div class="flex items-center gap-2">
                  <input type="color" id="color_secondary" value="#1e293b" class="color-input">
                  <input type="text" id="color_secondary_hex" value="#1e293b"
                    class="flex-1 px-3 py-2 text-sm border border-gray-300 rounded-lg font-mono">
                </div>
              </div>
              <div>
                <label class="block text-xs font-medium text-gray-600 mb-2">Accent</label>
                <div class="flex items-center gap-2">
                  <input type="color" id="color_accent" value="#f97316" class="color-input">
                  <input type="text" id="color_accent_hex" value="#f97316"
                    class="flex-1 px-3 py-2 text-sm border border-gray-300 rounded-lg font-mono">
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Advanced Options -->
        <div class="border-t border-gray-200 pt-6">
          <button type="button" id="toggle-advanced" class="flex items-center gap-2 text-sm font-semibold text-gray-700 mb-4">
            <svg id="advanced-arrow" class="w-4 h-4 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7"/>
            </svg>
            Advanced Options
          </button>
          <div id="advanced-options" class="hidden space-y-6">
            <!-- Generation Mode -->
            <div>
              <label class="block text-sm font-semibold text-gray-700 mb-3">Generation Mode</label>
              <div class="grid grid-cols-1 md:grid-cols-2 gap-3">
                <label class="option-card selected cursor-pointer border-2 border-gray-200 rounded-xl p-4" data-value="single">
                  <input type="radio" name="generation_mode" value="single" checked class="sr-only">
                  <div class="flex items-center gap-3">
                    <div class="text-2xl">📄</div>
                    <div>
                      <div class="font-medium text-sm">Single Page</div>
                      <div class="text-xs text-gray-500">Landing page only</div>
                    </div>
                  </div>
                </label>
                <label class="option-card cursor-pointer border-2 border-gray-200 rounded-xl p-4" data-value="multipage">
                  <input type="radio" name="generation_mode" value="multipage" class="sr-only">
                  <div class="flex items-center gap-3">
                    <div class="text-2xl">📚</div>
                    <div>
                      <div class="font-medium text-sm">Multi-Page Website</div>
                      <div class="text-xs text-gray-500">Home, About, Services, Contact...</div>
                    </div>
                  </div>
                </label>
              </div>
            </div>

            <!-- A/B Variants -->
            <div>
              <label class="block text-sm font-semibold text-gray-700 mb-3">Design Variants (A/B Testing)</label>
              <div class="grid grid-cols-3 gap-3">
                <label class="option-card selected cursor-pointer border-2 border-gray-200 rounded-xl p-4 text-center" data-value="1">
                  <input type="radio" name="variant_count" value="1" checked class="sr-only">
                  <div class="font-medium">1 Design</div>
                  <div class="text-xs text-gray-500">Standard</div>
                </label>
                <label class="option-card cursor-pointer border-2 border-gray-200 rounded-xl p-4 text-center" data-value="2">
                  <input type="radio" name="variant_count" value="2" class="sr-only">
                  <div class="font-medium">2 Designs</div>
                  <div class="text-xs text-gray-500">A/B comparison</div>
                </label>
                <label class="option-card cursor-pointer border-2 border-gray-200 rounded-xl p-4 text-center" data-value="3">
                  <input type="radio" name="variant_count" value="3" class="sr-only">
                  <div class="font-medium">3 Designs</div>
                  <div class="text-xs text-gray-500">More options</div>
                </label>
              </div>
            </div>

            <!-- White-Label Mode -->
            <div>
              <label class="block text-sm font-semibold text-gray-700 mb-3">White-Label Mode (Agency)</label>
              <div class="flex items-center gap-4">
                <label class="flex items-center gap-2 cursor-pointer">
                  <input type="checkbox" id="white_label" name="white_label"
                    class="w-5 h-5 text-brand-600 rounded focus:ring-brand-500" />
                  <span class="text-sm text-gray-700">
                    <span class="font-medium">Enable White-Label</span>
                    <span class="text-gray-500">- Remove ReDesign.ai branding</span>
                  </span>
                </label>
              </div>
              <div id="white-label-options" class="hidden mt-4 p-4 bg-gray-50 rounded-xl">
                <div class="space-y-4">
                  <div>
                    <label class="block text-xs font-medium text-gray-600 mb-2">Your Company Name</label>
                    <input type="text" id="wl_company_name" placeholder="Your Agency Name"
                      class="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg">
                  </div>
                  <div>
                    <label class="block text-xs font-medium text-gray-600 mb-2">Your Logo URL</label>
                    <input type="url" id="wl_logo_url" placeholder="https://yoursite.com/logo.png"
                      class="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg">
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Submit Button -->
        <button type="submit" id="submit-btn"
          class="w-full gradient-bg text-white font-semibold py-4 px-6 rounded-xl hover:opacity-90 transition flex items-center justify-center gap-2 text-lg shadow-lg">
          <span id="btn-text">Generate Redesign</span>
          <div id="btn-spinner" class="spinner hidden"></div>
        </button>
      </form>

      <!-- Status Messages -->
      <div id="status" class="mt-6 hidden">
        <div class="bg-blue-50 border border-blue-200 rounded-xl p-4">
          <div class="flex items-center gap-3">
            <div class="animate-spin h-5 w-5 border-2 border-blue-500 border-t-transparent rounded-full"></div>
            <p id="status-text" class="text-blue-800"></p>
          </div>
        </div>
      </div>

      <!-- Error Messages -->
      <div id="error" class="mt-6 hidden">
        <div class="bg-red-50 border border-red-200 rounded-xl p-4">
          <p id="error-text" class="text-red-800"></p>
        </div>
      </div>

      <!-- Success Result -->
      <div id="result" class="mt-6 hidden">
        <div class="bg-green-50 border border-green-200 rounded-xl p-6">
          <div class="flex items-center gap-2 mb-4">
            <span class="text-2xl">✨</span>
            <h3 class="text-lg font-semibold text-green-800">Redesign Complete!</h3>
          </div>
          <div class="space-y-4">
            <!-- Before/After Comparison Slider -->
            <div class="bg-white rounded-xl border border-green-100 overflow-hidden">
              <div class="flex items-center justify-between px-4 py-2 bg-gray-50 border-b">
                <span class="text-sm font-medium text-gray-700">Before / After Comparison</span>
                <div class="flex gap-2">
                  <button id="view-desktop" class="px-3 py-1 text-xs font-medium rounded-lg bg-brand-600 text-white">Desktop</button>
                  <button id="view-tablet" class="px-3 py-1 text-xs font-medium rounded-lg bg-gray-200 text-gray-700 hover:bg-gray-300">Tablet</button>
                  <button id="view-mobile" class="px-3 py-1 text-xs font-medium rounded-lg bg-gray-200 text-gray-700 hover:bg-gray-300">Mobile</button>
                </div>
              </div>
              <div id="comparison-container" class="relative h-[400px] overflow-hidden">
                <!-- Original Screenshot (Left) -->
                <div id="original-side" class="absolute inset-0 overflow-hidden" style="clip-path: inset(0 50% 0 0);">
                  <img id="original-screenshot" src="" alt="Original" class="w-full h-full object-cover object-top">
                  <div class="absolute top-2 left-2 bg-red-500 text-white text-xs px-2 py-1 rounded-full font-medium">BEFORE</div>
                </div>
                <!-- New Design (Right) -->
                <div class="absolute inset-0">
                  <iframe id="preview-frame" src="" class="w-full h-full border-0" style="transform-origin: top left;"></iframe>
                  <div class="absolute top-2 right-2 bg-green-500 text-white text-xs px-2 py-1 rounded-full font-medium">AFTER</div>
                </div>
                <!-- Slider Handle -->
                <div id="comparison-slider" class="absolute top-0 bottom-0 w-1 bg-white cursor-ew-resize" style="left: 50%; transform: translateX(-50%); z-index: 20;">
                  <div class="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-10 h-10 bg-white rounded-full shadow-lg flex items-center justify-center">
                    <svg class="w-6 h-6 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 9l4-4 4 4m0 6l-4 4-4-4"></path>
                    </svg>
                  </div>
                </div>
              </div>
            </div>

            <!-- Preview URL -->
            <div class="bg-white rounded-lg p-4 border border-green-100">
              <label class="block text-sm font-medium text-gray-600 mb-1">Preview URL</label>
              <a id="preview-url" href="#" target="_blank"
                class="text-brand-600 hover:text-brand-800 font-medium break-all"></a>
            </div>

            <!-- Performance Score -->
            <div id="performance-score" class="bg-white rounded-xl border border-green-100 p-4">
              <div class="flex items-center justify-between mb-4">
                <h4 class="font-semibold text-gray-800">Performance Score</h4>
                <div class="flex items-center gap-2">
                  <span id="overall-score" class="text-2xl font-bold text-green-600">--</span>
                  <span class="text-gray-500">/100</span>
                </div>
              </div>
              <div class="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div class="text-center">
                  <div class="text-3xl mb-1" id="load-time-icon">⚡</div>
                  <div id="load-time" class="font-semibold text-gray-800">--</div>
                  <div class="text-xs text-gray-500">Load Time</div>
                </div>
                <div class="text-center">
                  <div class="text-3xl mb-1">📱</div>
                  <div id="mobile-score" class="font-semibold text-gray-800">--</div>
                  <div class="text-xs text-gray-500">Mobile</div>
                </div>
                <div class="text-center">
                  <div class="text-3xl mb-1">♿</div>
                  <div id="accessibility-score" class="font-semibold text-gray-800">--</div>
                  <div class="text-xs text-gray-500">Accessibility</div>
                </div>
                <div class="text-center">
                  <div class="text-3xl mb-1">🔍</div>
                  <div id="seo-score" class="font-semibold text-gray-800">--</div>
                  <div class="text-xs text-gray-500">SEO</div>
                </div>
              </div>
              <div id="score-improvements" class="mt-4 hidden">
                <button id="toggle-improvements" class="text-sm text-brand-600 hover:text-brand-800 font-medium">
                  Show Improvements →
                </button>
                <ul id="improvements-list" class="hidden mt-2 text-sm text-gray-600 space-y-1 pl-4 list-disc"></ul>
              </div>
            </div>

            <!-- Multi-Page Results (hidden by default) -->
            <div id="multipage-results" class="hidden bg-white rounded-xl border border-green-100 p-4">
              <h4 class="font-semibold text-gray-800 mb-3">Generated Pages</h4>
              <div id="pages-list" class="space-y-2"></div>
            </div>

            <!-- A/B Variants (hidden by default) -->
            <div id="variants-results" class="hidden bg-white rounded-xl border border-green-100 p-4">
              <h4 class="font-semibold text-gray-800 mb-3">Design Variants</h4>
              <div id="variants-list" class="grid grid-cols-1 md:grid-cols-3 gap-3"></div>
            </div>

            <!-- Action Buttons -->
            <div class="grid grid-cols-2 md:grid-cols-4 gap-3">
              <button id="open-preview"
                class="bg-brand-600 text-white py-3 px-4 rounded-xl hover:bg-brand-700 transition font-medium flex items-center justify-center gap-2">
                <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14"></path></svg>
                Preview
              </button>
              <button id="open-chat"
                class="bg-gray-800 text-white py-3 px-4 rounded-xl hover:bg-gray-900 transition font-medium flex items-center justify-center gap-2">
                <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"></path></svg>
                Refine
              </button>
              <button id="download-html"
                class="border border-gray-300 text-gray-700 py-3 px-4 rounded-xl hover:bg-gray-50 transition font-medium flex items-center justify-center gap-2">
                <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"></path></svg>
                Download
              </button>
              <button id="new-redesign"
                class="border border-gray-300 text-gray-700 py-3 px-4 rounded-xl hover:bg-gray-50 transition font-medium flex items-center justify-center gap-2">
                <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4"></path></svg>
                New
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>

  <!-- How It Works -->
  <div class="max-w-4xl mx-auto px-4 py-16">
    <h2 class="text-2xl font-bold text-gray-900 text-center mb-12">How It Works</h2>
    <div class="grid md:grid-cols-4 gap-8">
      <div class="text-center">
        <div class="w-14 h-14 bg-brand-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
          <span class="text-2xl">🔗</span>
        </div>
        <h3 class="font-semibold mb-2">Enter URL</h3>
        <p class="text-gray-600 text-sm">Paste any website URL</p>
      </div>
      <div class="text-center">
        <div class="w-14 h-14 bg-brand-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
          <span class="text-2xl">⚙️</span>
        </div>
        <h3 class="font-semibold mb-2">Customize</h3>
        <p class="text-gray-600 text-sm">Choose images, colors & style</p>
      </div>
      <div class="text-center">
        <div class="w-14 h-14 bg-brand-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
          <span class="text-2xl">🤖</span>
        </div>
        <h3 class="font-semibold mb-2">AI Magic</h3>
        <p class="text-gray-600 text-sm">AI generates stunning design</p>
      </div>
      <div class="text-center">
        <div class="w-14 h-14 bg-brand-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
          <span class="text-2xl">✨</span>
        </div>
        <h3 class="font-semibold mb-2">Preview & Refine</h3>
        <p class="text-gray-600 text-sm">Chat with AI to perfect it</p>
      </div>
    </div>
  </div>

  <!-- AI Chat Widget (hidden initially) -->
  <div id="chat-widget" class="fixed bottom-6 right-6 z-50 hidden">
    <div class="bg-white rounded-2xl shadow-2xl w-96 max-h-[600px] flex flex-col overflow-hidden border border-gray-200">
      <div class="gradient-bg px-4 py-3 flex items-center justify-between">
        <div class="flex items-center gap-2">
          <span class="text-xl">💬</span>
          <span class="font-semibold text-white">AI Design Assistant</span>
        </div>
        <button id="close-chat" class="text-white/80 hover:text-white">
          <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path>
          </svg>
        </button>
      </div>
      <div id="chat-messages" class="flex-1 overflow-y-auto p-4 space-y-4 min-h-[300px]">
        <div class="flex gap-3">
          <div class="w-8 h-8 rounded-full bg-brand-100 flex items-center justify-center flex-shrink-0">🤖</div>
          <div class="bg-gray-100 rounded-2xl rounded-tl-none px-4 py-2 max-w-[80%]">
            <p class="text-sm">Hi! I can help you refine your redesign. Try asking me to:</p>
            <ul class="text-sm text-gray-600 mt-2 space-y-1">
              <li>• "Make the hero section darker"</li>
              <li>• "Change buttons to rounded"</li>
              <li>• "Add a testimonials section"</li>
              <li>• "Generate a new hero image"</li>
            </ul>
          </div>
        </div>
      </div>
      <div class="border-t border-gray-200 p-4">
        <div class="flex gap-2">
          <input type="text" id="chat-input" placeholder="Describe your changes..."
            class="flex-1 px-4 py-2 border border-gray-300 rounded-xl focus:ring-2 focus:ring-brand-500 focus:border-transparent text-sm">
          <button id="chat-send"
            class="bg-brand-600 text-white px-4 py-2 rounded-xl hover:bg-brand-700 transition">
            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8"></path>
            </svg>
          </button>
        </div>
      </div>
    </div>
  </div>

  <script>
    // Elements
    const form = document.getElementById('redesign-form');
    const submitBtn = document.getElementById('submit-btn');
    const btnText = document.getElementById('btn-text');
    const btnSpinner = document.getElementById('btn-spinner');
    const statusDiv = document.getElementById('status');
    const statusText = document.getElementById('status-text');
    const errorDiv = document.getElementById('error');
    const errorText = document.getElementById('error-text');
    const resultDiv = document.getElementById('result');
    const previewUrl = document.getElementById('preview-url');
    const customColors = document.getElementById('custom-colors');
    const chatWidget = document.getElementById('chat-widget');
    const chatMessages = document.getElementById('chat-messages');
    const chatInput = document.getElementById('chat-input');

    let currentProjectId = null;

    // Status messages
    const statusMessages = {
      'pending': 'Starting redesign process...',
      'screenshotting': 'Capturing website screenshot...',
      'scraping': 'Extracting content & images...',
      'analyzing': 'AI analyzing design...',
      'upscaling': 'Enhancing images with AI...',
      'generating_images': 'Generating new images...',
      'generating': 'Creating stunning new design...',
      'validating': 'Validating output...',
      'deploying': 'Deploying preview...',
      'completed': 'Redesign complete!'
    };

    // Advanced options toggle
    const toggleAdvanced = document.getElementById('toggle-advanced');
    const advancedOptions = document.getElementById('advanced-options');
    const advancedArrow = document.getElementById('advanced-arrow');
    if (toggleAdvanced && advancedOptions) {
      toggleAdvanced.addEventListener('click', () => {
        advancedOptions.classList.toggle('hidden');
        advancedArrow.classList.toggle('rotate-90');
      });
    }

    // White-label toggle
    const whiteLabelCheckbox = document.getElementById('white_label');
    const whiteLabelOptions = document.getElementById('white-label-options');
    if (whiteLabelCheckbox && whiteLabelOptions) {
      whiteLabelCheckbox.addEventListener('change', () => {
        whiteLabelOptions.classList.toggle('hidden', !whiteLabelCheckbox.checked);
      });
    }

    // Option card selection
    document.querySelectorAll('.option-card').forEach(card => {
      card.addEventListener('click', function() {
        const name = this.querySelector('input').name;
        document.querySelectorAll(\`.option-card input[name="\${name}"]\`).forEach(input => {
          input.closest('.option-card').classList.remove('selected');
        });
        this.classList.add('selected');

        // Show/hide custom colors
        if (name === 'color_mode') {
          customColors.classList.toggle('hidden', this.dataset.value !== 'custom');
        }
      });
    });

    // Sync color inputs
    ['primary', 'secondary', 'accent'].forEach(color => {
      const picker = document.getElementById('color_' + color);
      const hex = document.getElementById('color_' + color + '_hex');
      picker.addEventListener('input', () => hex.value = picker.value);
      hex.addEventListener('input', () => {
        if (/^#[0-9A-Fa-f]{6}$/.test(hex.value)) picker.value = hex.value;
      });
    });

    function setLoading(loading, status = '') {
      submitBtn.disabled = loading;
      btnText.textContent = loading ? 'Processing...' : 'Generate Redesign';
      btnSpinner.classList.toggle('hidden', !loading);
      if (status) {
        statusDiv.classList.remove('hidden');
        statusText.textContent = statusMessages[status] || status;
      }
    }

    function showError(message) {
      errorDiv.classList.remove('hidden');
      errorText.textContent = message;
      statusDiv.classList.add('hidden');
    }

    function showResult(url, projectId, screenshotUrl, performanceScore, pages, variants) {
      currentProjectId = projectId;
      resultDiv.classList.remove('hidden');
      statusDiv.classList.add('hidden');
      errorDiv.classList.add('hidden');
      const fullUrl = url.startsWith('/') ? window.location.origin + url : url;
      previewUrl.href = fullUrl;
      previewUrl.textContent = fullUrl;

      // Load comparison preview
      const previewFrame = document.getElementById('preview-frame');
      const originalScreenshot = document.getElementById('original-screenshot');
      previewFrame.src = fullUrl;
      if (screenshotUrl) {
        originalScreenshot.src = screenshotUrl;
      } else {
        // If no screenshot, try to fetch from project
        fetch('/api/projects/' + projectId)
          .then(res => res.json())
          .then(data => {
            if (data.success && data.data.screenshot_url) {
              originalScreenshot.src = data.data.screenshot_url;
            }
          })
          .catch(() => {});
      }

      // Display performance score
      if (performanceScore) {
        displayPerformanceScore(performanceScore);
      } else {
        // Fetch performance score from API
        fetch('/api/projects/' + projectId + '/score')
          .then(res => res.json())
          .then(data => {
            if (data.success && data.score) {
              displayPerformanceScore(data.score);
            }
          })
          .catch(() => {});
      }

      // Display multi-page results
      if (pages && pages.length > 1) {
        const multipageResults = document.getElementById('multipage-results');
        const pagesList = document.getElementById('pages-list');
        multipageResults.classList.remove('hidden');
        pagesList.innerHTML = pages.map(page => \`
          <a href="/preview/\${projectId}/\${page.filename}" target="_blank"
            class="flex items-center justify-between p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition">
            <div class="flex items-center gap-3">
              <span class="text-lg">\${page.type === 'home' ? '🏠' : page.type === 'about' ? 'ℹ️' : page.type === 'services' ? '⚙️' : page.type === 'contact' ? '📞' : '📄'}</span>
              <span class="font-medium">\${page.title}</span>
            </div>
            <svg class="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14"></path>
            </svg>
          </a>
        \`).join('');
      }

      // Display variants
      if (variants && variants.length > 1) {
        const variantsResults = document.getElementById('variants-results');
        const variantsList = document.getElementById('variants-list');
        variantsResults.classList.remove('hidden');
        variantsList.innerHTML = variants.map((variant, i) => \`
          <button onclick="selectVariant('\${variant.id}')"
            class="p-4 border-2 border-gray-200 rounded-xl hover:border-brand-500 transition text-left \${i === 0 ? 'border-brand-500 bg-brand-50' : ''}">
            <div class="font-medium mb-1">Variant \${String.fromCharCode(65 + i)}</div>
            <div class="text-sm text-gray-500">\${variant.stylePreset}</div>
          </button>
        \`).join('');
      }
    }

    function displayPerformanceScore(score) {
      const getScoreColor = (val) => {
        if (val >= 90) return 'text-green-600';
        if (val >= 70) return 'text-yellow-600';
        if (val >= 50) return 'text-orange-600';
        return 'text-red-600';
      };

      document.getElementById('overall-score').textContent = score.overall;
      document.getElementById('overall-score').className = 'text-2xl font-bold ' + getScoreColor(score.overall);
      document.getElementById('load-time').textContent = score.loadTime;
      document.getElementById('mobile-score').textContent = score.mobileScore;
      document.getElementById('mobile-score').className = 'font-semibold ' + getScoreColor(score.mobileScore);
      document.getElementById('accessibility-score').textContent = score.accessibilityScore;
      document.getElementById('accessibility-score').className = 'font-semibold ' + getScoreColor(score.accessibilityScore);
      document.getElementById('seo-score').textContent = score.seoScore;
      document.getElementById('seo-score').className = 'font-semibold ' + getScoreColor(score.seoScore);

      // Show improvements if any
      if (score.improvements && score.improvements.length > 0) {
        const improvementsSection = document.getElementById('score-improvements');
        const improvementsList = document.getElementById('improvements-list');
        improvementsSection.classList.remove('hidden');
        improvementsList.innerHTML = score.improvements.map(imp => \`<li>\${imp}</li>\`).join('');

        document.getElementById('toggle-improvements').addEventListener('click', () => {
          improvementsList.classList.toggle('hidden');
        });
      }
    }

    function selectVariant(variantId) {
      fetch('/api/projects/' + currentProjectId + '/select-variant', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ variant_id: variantId })
      }).then(res => res.json()).then(data => {
        if (data.success) {
          // Reload preview
          document.getElementById('preview-frame').src = document.getElementById('preview-frame').src;
        }
      });
    }

    function reset() {
      errorDiv.classList.add('hidden');
      resultDiv.classList.add('hidden');
      statusDiv.classList.add('hidden');
      chatWidget.classList.add('hidden');
      setLoading(false);
    }

    // Form submission
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      reset();
      setLoading(true, 'analyzing');

      const generationModeInput = document.querySelector('input[name="generation_mode"]:checked');
      const variantCountInput = document.querySelector('input[name="variant_count"]:checked');
      const whiteLabelInput = document.getElementById('white_label');

      const formData = {
        url: document.getElementById('url').value,
        business_type: document.getElementById('business_type').value,
        style_preset: document.getElementById('style_preset').value,
        image_mode: document.querySelector('input[name="image_mode"]:checked').value,
        upscale_images: document.getElementById('upscale_images').checked,
        color_mode: document.querySelector('input[name="color_mode"]:checked').value,
        generation_mode: generationModeInput ? generationModeInput.value : 'single',
        variant_count: variantCountInput ? parseInt(variantCountInput.value) : 1,
        white_label: whiteLabelInput ? whiteLabelInput.checked : false,
      };

      // Add custom colors if selected
      if (formData.color_mode === 'custom') {
        formData.custom_colors = {
          primary: document.getElementById('color_primary').value,
          secondary: document.getElementById('color_secondary').value,
          accent: document.getElementById('color_accent').value,
        };
      }

      // Add white-label branding if enabled
      if (formData.white_label) {
        const companyName = document.getElementById('wl_company_name')?.value;
        const logoUrl = document.getElementById('wl_logo_url')?.value;
        if (companyName || logoUrl) {
          formData.custom_branding = {
            company_name: companyName || undefined,
            logo_url: logoUrl || undefined,
          };
        }
      }

      try {
        const res = await fetch('/api/redesign', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(formData)
        });

        const data = await res.json();

        if (!data.success) {
          throw new Error(data.error || 'Request failed');
        }

        if (data.data.preview_url) {
          setLoading(false);
          showResult(
            data.data.preview_url,
            data.data.id,
            data.data.screenshot_url,
            data.data.performance_score,
            data.data.pages,
            data.data.variants
          );
        }
      } catch (err) {
        setLoading(false);
        showError(err.message);
      }
    });

    // Button handlers
    document.getElementById('open-preview').addEventListener('click', () => {
      window.open(previewUrl.href, '_blank');
    });

    document.getElementById('open-chat').addEventListener('click', () => {
      chatWidget.classList.remove('hidden');
    });

    document.getElementById('close-chat').addEventListener('click', () => {
      chatWidget.classList.add('hidden');
    });

    document.getElementById('new-redesign').addEventListener('click', () => {
      reset();
      form.reset();
      document.querySelectorAll('.option-card').forEach(card => {
        card.classList.remove('selected');
        if (card.querySelector('input').checked) card.classList.add('selected');
      });
    });

    // Chat functionality
    async function sendChatMessage() {
      const message = chatInput.value.trim();
      if (!message || !currentProjectId) return;

      // Add user message
      chatMessages.innerHTML += \`
        <div class="flex gap-3 justify-end">
          <div class="bg-brand-600 text-white rounded-2xl rounded-tr-none px-4 py-2 max-w-[80%]">
            <p class="text-sm">\${message}</p>
          </div>
        </div>
      \`;
      chatInput.value = '';
      chatMessages.scrollTop = chatMessages.scrollHeight;

      // Add loading indicator
      const loadingId = 'loading-' + Date.now();
      chatMessages.innerHTML += \`
        <div id="\${loadingId}" class="flex gap-3">
          <div class="w-8 h-8 rounded-full bg-brand-100 flex items-center justify-center flex-shrink-0">🤖</div>
          <div class="bg-gray-100 rounded-2xl rounded-tl-none px-4 py-2">
            <div class="flex items-center gap-2">
              <div class="animate-spin h-4 w-4 border-2 border-brand-500 border-t-transparent rounded-full"></div>
              <span class="text-sm text-gray-500">Thinking...</span>
            </div>
          </div>
        </div>
      \`;
      chatMessages.scrollTop = chatMessages.scrollHeight;

      try {
        const res = await fetch('/api/chat', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ project_id: currentProjectId, message })
        });

        const data = await res.json();
        document.getElementById(loadingId).remove();

        if (data.success) {
          chatMessages.innerHTML += \`
            <div class="flex gap-3">
              <div class="w-8 h-8 rounded-full bg-brand-100 flex items-center justify-center flex-shrink-0">🤖</div>
              <div class="bg-gray-100 rounded-2xl rounded-tl-none px-4 py-2 max-w-[80%]">
                <p class="text-sm">\${data.reply}</p>
                \${data.updated ? '<p class="text-xs text-brand-600 mt-2">✓ Changes applied - <a href="' + previewUrl.href + '" target="_blank" class="underline">Refresh preview</a></p>' : ''}
              </div>
            </div>
          \`;
        } else {
          throw new Error(data.error);
        }
      } catch (err) {
        document.getElementById(loadingId)?.remove();
        chatMessages.innerHTML += \`
          <div class="flex gap-3">
            <div class="w-8 h-8 rounded-full bg-red-100 flex items-center justify-center flex-shrink-0">❌</div>
            <div class="bg-red-50 rounded-2xl rounded-tl-none px-4 py-2 max-w-[80%]">
              <p class="text-sm text-red-600">Error: \${err.message}</p>
            </div>
          </div>
        \`;
      }
      chatMessages.scrollTop = chatMessages.scrollHeight;
    }

    document.getElementById('chat-send').addEventListener('click', sendChatMessage);
    chatInput.addEventListener('keypress', (e) => {
      if (e.key === 'Enter') sendChatMessage();
    });

    // Comparison Slider Functionality
    const comparisonSlider = document.getElementById('comparison-slider');
    const comparisonContainer = document.getElementById('comparison-container');
    const originalSide = document.getElementById('original-side');
    let isDragging = false;

    function updateSliderPosition(clientX) {
      const rect = comparisonContainer.getBoundingClientRect();
      let x = clientX - rect.left;
      x = Math.max(0, Math.min(x, rect.width));
      const percent = (x / rect.width) * 100;
      comparisonSlider.style.left = percent + '%';
      originalSide.style.clipPath = \`inset(0 \${100 - percent}% 0 0)\`;
    }

    comparisonSlider.addEventListener('mousedown', () => isDragging = true);
    document.addEventListener('mouseup', () => isDragging = false);
    document.addEventListener('mousemove', (e) => {
      if (isDragging) updateSliderPosition(e.clientX);
    });

    comparisonSlider.addEventListener('touchstart', () => isDragging = true);
    document.addEventListener('touchend', () => isDragging = false);
    document.addEventListener('touchmove', (e) => {
      if (isDragging && e.touches[0]) updateSliderPosition(e.touches[0].clientX);
    });

    // Device Preview Toggles
    const deviceBtns = {
      desktop: document.getElementById('view-desktop'),
      tablet: document.getElementById('view-tablet'),
      mobile: document.getElementById('view-mobile')
    };

    Object.entries(deviceBtns).forEach(([device, btn]) => {
      btn.addEventListener('click', () => {
        // Update button styles
        Object.values(deviceBtns).forEach(b => {
          b.classList.remove('bg-brand-600', 'text-white');
          b.classList.add('bg-gray-200', 'text-gray-700');
        });
        btn.classList.remove('bg-gray-200', 'text-gray-700');
        btn.classList.add('bg-brand-600', 'text-white');

        // Update preview container
        comparisonContainer.classList.remove('preview-desktop', 'preview-tablet', 'preview-mobile');
        comparisonContainer.classList.add('preview-' + device);
      });
    });

    // Download HTML functionality
    document.getElementById('download-html').addEventListener('click', async () => {
      if (!currentProjectId) return;
      try {
        const res = await fetch('/api/projects/' + currentProjectId);
        const data = await res.json();
        if (data.success && data.data.generated_html) {
          const blob = new Blob([data.data.generated_html], { type: 'text/html' });
          const url = URL.createObjectURL(blob);
          const a = document.createElement('a');
          a.href = url;
          a.download = 'redesign-' + currentProjectId + '.html';
          document.body.appendChild(a);
          a.click();
          document.body.removeChild(a);
          URL.revokeObjectURL(url);
        }
      } catch (err) {
        alert('Failed to download: ' + err.message);
      }
    });
  </script>
</body>
</html>`;
}
