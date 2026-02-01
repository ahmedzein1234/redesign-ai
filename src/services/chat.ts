/**
 * AI Chat Service for design refinements
 */

const OPENROUTER_API_URL = 'https://openrouter.ai/api/v1/chat/completions';
// Use Claude Haiku for fast, cheap chat responses
const CHAT_MODEL = 'anthropic/claude-3-haiku-20240307';

interface ChatRequest {
  projectId: string;
  message: string;
  currentHtml: string;
  analysisJson?: string;
}

interface ChatResponse {
  reply: string;
  updatedHtml?: string;
  changes?: string[];
}

/**
 * Process a chat message and potentially update the HTML
 */
export async function processChat(
  apiKey: string,
  request: ChatRequest
): Promise<ChatResponse> {
  const { message, currentHtml, analysisJson } = request;

  const systemPrompt = `You are an expert web designer assistant helping refine a website redesign.

You can help with:
1. Visual changes (colors, fonts, spacing)
2. Layout modifications
3. Content updates
4. Adding/removing sections
5. Style adjustments

When the user requests a change:
1. Understand what they want
2. If it requires HTML changes, provide the COMPLETE updated HTML
3. Explain what you changed

IMPORTANT RULES:
- If providing updated HTML, wrap it in <updated-html> tags
- Keep all existing functionality intact
- Maintain Tailwind CSS classes
- Preserve the overall structure unless asked to change it
- Be concise in explanations

Current HTML has Tailwind CSS loaded and custom colors defined.`;

  const userPrompt = `The user wants to refine their website redesign.

CURRENT HTML:
\`\`\`html
${currentHtml.slice(0, 15000)}
\`\`\`

${analysisJson ? `ANALYSIS CONTEXT:\n${analysisJson.slice(0, 2000)}` : ''}

USER REQUEST: "${message}"

If this requires HTML changes, provide the complete updated HTML wrapped in <updated-html></updated-html> tags.
If it's just a question or doesn't need code changes, just respond conversationally.`;

  try {
    const response = await fetch(OPENROUTER_API_URL, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
        'HTTP-Referer': 'https://redesign.ai',
        'X-Title': 'ReDesign.ai Chat',
      },
      body: JSON.stringify({
        model: CHAT_MODEL,
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: userPrompt },
        ],
        max_tokens: 8000,
        temperature: 0.3,
      }),
    });

    if (!response.ok) {
      const error = await response.text();
      throw new Error(`Chat API error: ${error}`);
    }

    const data = await response.json() as {
      choices: Array<{ message: { content: string } }>;
    };

    const content = data.choices?.[0]?.message?.content || '';

    // Check if there's updated HTML
    const htmlMatch = content.match(/<updated-html>([\s\S]*?)<\/updated-html>/);

    if (htmlMatch) {
      const updatedHtml = htmlMatch[1].trim();
      const reply = content
        .replace(/<updated-html>[\s\S]*?<\/updated-html>/, '')
        .trim() || "I've made the changes you requested.";

      return {
        reply,
        updatedHtml,
        changes: extractChanges(content),
      };
    }

    return { reply: content };
  } catch (e) {
    console.error('Chat error:', e);
    throw e;
  }
}

/**
 * Extract change descriptions from response
 */
function extractChanges(content: string): string[] {
  const changes: string[] = [];

  // Look for bullet points or numbered lists
  const lines = content.split('\n');
  for (const line of lines) {
    const trimmed = line.trim();
    if (trimmed.match(/^[-•*]\s+/) || trimmed.match(/^\d+\.\s+/)) {
      changes.push(trimmed.replace(/^[-•*\d.]\s+/, ''));
    }
  }

  return changes.slice(0, 5); // Limit to 5 changes
}

/**
 * Generate quick refinement suggestions based on current design
 */
export function getSuggestions(currentHtml: string): string[] {
  const suggestions: string[] = [];

  // Analyze current HTML for potential improvements
  if (!currentHtml.includes('animation')) {
    suggestions.push('Add subtle animations to buttons and cards');
  }

  if (!currentHtml.includes('testimonial')) {
    suggestions.push('Add a testimonials section');
  }

  if (!currentHtml.includes('newsletter') && !currentHtml.includes('subscribe')) {
    suggestions.push('Add a newsletter signup form');
  }

  if (!currentHtml.includes('dark:')) {
    suggestions.push('Add dark mode support');
  }

  if (!currentHtml.includes('FAQ') && !currentHtml.includes('faq')) {
    suggestions.push('Add an FAQ section');
  }

  suggestions.push('Make the hero section more dramatic');
  suggestions.push('Change the color scheme');
  suggestions.push('Make buttons more rounded');

  return suggestions.slice(0, 5);
}

/**
 * System prompt for different refinement types
 */
export const REFINEMENT_PROMPTS = {
  colors: `Update the color scheme. The user wants: {request}
Modify the Tailwind config colors and all color classes throughout.`,

  layout: `Modify the layout. The user wants: {request}
Adjust the grid, flexbox, and spacing classes.`,

  typography: `Update typography. The user wants: {request}
Change font families, sizes, and weights.`,

  images: `Update images. The user wants: {request}
Replace image URLs or adjust image styling.`,

  sections: `Modify sections. The user wants: {request}
Add, remove, or reorder sections.`,

  animations: `Add/modify animations. The user wants: {request}
Add CSS animations or Tailwind animation classes.`,
};
