/**
 * Asset Generation Prompts for Kimi K2.5
 * Used to generate SVG icons, logos, backgrounds, and other visual assets
 */

/**
 * Prompt for recreating a logo as clean SVG
 */
export const LOGO_PROMPT = `Analyze this logo image and recreate it as clean, optimized SVG code.

Requirements:
- Maintain exact proportions and visual appearance
- Extract and use the original colors (provide hex values)
- Simplify to clean vector paths where possible
- Optimize for web (minimal path points, no unnecessary groups)
- Include proper viewBox for responsive scaling
- Keep file size minimal

Output format:
Return ONLY the SVG code, starting with <svg and ending with </svg>.
No explanations, no markdown, just clean SVG.`;

/**
 * Prompt for generating icon set
 */
export function getIconsPrompt(iconList: string[], colors: string[]): string {
  return `Generate a consistent set of SVG icons for a website.

Icons needed: ${iconList.join(', ')}

Brand colors to use:
- Primary: ${colors[0] || '#2563EB'}
- Secondary: ${colors[1] || '#1E293B'}
- Accent: ${colors[2] || '#F97316'}

Requirements:
- Each icon: 24x24 viewBox
- Stroke width: 2px (or consistent filled style)
- Same visual weight across all icons
- Modern, minimal aesthetic
- Single color per icon (use stroke="currentColor" for flexibility)
- Clean, optimized paths

Output format:
Return a JSON object where keys are icon names and values are complete SVG strings:
{
  "iconName1": "<svg viewBox=\"0 0 24 24\"...>...</svg>",
  "iconName2": "<svg viewBox=\"0 0 24 24\"...>...</svg>"
}

No markdown, no explanations, just the JSON object.`;
}

/**
 * Prompt for generating background assets
 */
export function getBackgroundsPrompt(colors: string[], style: string): string {
  return `Generate modern background assets for a website redesign.

Brand palette:
- Primary: ${colors[0] || '#2563EB'}
- Secondary: ${colors[1] || '#1E293B'}
- Accent: ${colors[2] || '#F97316'}

Style: ${style}

Generate these 4 assets:

1. CSS Gradient - A modern gradient for hero section background
2. Blob SVG - An organic blob shape for decorative use
3. Noise SVG - A subtle grain/noise texture overlay
4. Wave SVG - A wave shape for section dividers

Output format:
Return a JSON object:
{
  "gradient": "background: linear-gradient(...);",
  "blob": "<svg viewBox=\"0 0 200 200\">...</svg>",
  "noise": "<svg viewBox=\"0 0 200 200\"><filter id=\"noise\">...</filter><rect.../></svg>",
  "wave": "<svg viewBox=\"0 0 1440 100\" preserveAspectRatio=\"none\">...</svg>"
}

Requirements:
- Gradient should use brand colors with modern angles
- Blob should be organic, asymmetric, roughly 200x200
- Noise should be subtle fractal noise, opacity ~0.03
- Wave should span full width, height ~100px

No markdown, no explanations, just the JSON object.`;
}

/**
 * Prompt for generating favicon
 */
export function getFaviconPrompt(businessName: string, color: string, businessType: string): string {
  return `Create a simple, recognizable favicon SVG for "${businessName}".

Primary color: ${color}
Business type: ${businessType}

Requirements:
- 32x32 viewBox (will scale down to 16x16)
- Extremely simple - readable at tiny sizes
- Use the primary brand color
- Maximum 1-2 elements
- Works on both light and dark backgrounds
- Consider using first letter(s) or simple icon representing the business

Output format:
Return ONLY the SVG code, starting with <svg and ending with </svg>.
No explanations, no markdown, just clean SVG.`;
}

/**
 * Prompt for generating hero illustration
 */
export function getHeroIllustrationPrompt(businessType: string, colors: string[]): string {
  return `Create a simple, modern SVG illustration for a ${businessType} website hero section.

Colors to use:
- Primary: ${colors[0] || '#2563EB'}
- Secondary: ${colors[1] || '#1E293B'}
- Accent: ${colors[2] || '#F97316'}
- Background elements: Use at 10-20% opacity

Requirements:
- Abstract/geometric style (not photorealistic)
- Should work at various sizes (400x300 to 800x600)
- Modern, professional aesthetic
- Minimal complexity (faster loading)
- Use viewBox for responsiveness

Output format:
Return ONLY the SVG code, starting with <svg and ending with </svg>.
No explanations, no markdown, just clean SVG.`;
}

/**
 * Prompt for generating social media icons
 */
export function getSocialIconsPrompt(platforms: string[], color: string): string {
  return `Generate SVG icons for these social media platforms: ${platforms.join(', ')}

Requirements:
- 24x24 viewBox each
- Use fill="${color}" or fill="currentColor"
- Official/recognizable shapes
- Optimized paths

Output format:
Return a JSON object:
{
  "facebook": "<svg...>...</svg>",
  "twitter": "<svg...>...</svg>",
  ...
}

No markdown, no explanations, just the JSON object.`;
}

/**
 * Prompt for generating decorative elements
 */
export function getDecorativeElementsPrompt(colors: string[], style: string): string {
  return `Generate decorative SVG elements for a ${style} website.

Colors:
- Primary: ${colors[0] || '#2563EB'}
- Accent: ${colors[1] || '#F97316'}

Generate these elements:
1. dots - A pattern of decorative dots
2. lines - Abstract line decoration
3. circle - A decorative circle/ring element
4. corner - A corner decoration for cards

Output format:
Return a JSON object:
{
  "dots": "<svg viewBox=\"0 0 100 100\">...</svg>",
  "lines": "<svg viewBox=\"0 0 100 50\">...</svg>",
  "circle": "<svg viewBox=\"0 0 100 100\">...</svg>",
  "corner": "<svg viewBox=\"0 0 50 50\">...</svg>"
}

Each should be subtle, professional, and optimized.
No markdown, no explanations, just the JSON object.`;
}
