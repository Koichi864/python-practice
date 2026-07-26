import type { MenuAnalysis, AnalysisRequest } from '@/types/menu';
import type { MenuVisionProvider } from './base';
import { MenuAnalysisSchema } from '@/lib/schemas/menu';
import { MENU_ANALYSIS_SYSTEM_PROMPT } from '@/lib/ai/prompts/menuAnalysis';
import { addSafetyWarnings } from '@/lib/safety/disclaimers';

export class OpenAIMenuVisionProvider implements MenuVisionProvider {
  private apiKey: string;
  private model: string;

  constructor(apiKey: string, model = 'gpt-4o') {
    this.apiKey = apiKey;
    this.model = model;
  }

  async analyzeImage(imageBase64: string, request: AnalysisRequest): Promise<MenuAnalysis> {
    const userPrompt = buildUserPrompt(request);

    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${this.apiKey}`,
      },
      body: JSON.stringify({
        model: this.model,
        max_tokens: 4096,
        messages: [
          { role: 'system', content: MENU_ANALYSIS_SYSTEM_PROMPT },
          {
            role: 'user',
            content: [
              {
                type: 'image_url',
                image_url: { url: `data:image/jpeg;base64,${imageBase64}`, detail: 'high' },
              },
              { type: 'text', text: userPrompt },
            ],
          },
        ],
        response_format: { type: 'json_object' },
      }),
      signal: AbortSignal.timeout(60000),
    });

    if (!response.ok) {
      throw new Error(`OpenAI API error: ${response.status}`);
    }

    const data = await response.json() as { choices?: Array<{ message?: { content?: string } }> };
    const content = data?.choices?.[0]?.message?.content;
    if (!content) throw new Error('Empty response from OpenAI');

    let parsed: unknown;
    try {
      parsed = JSON.parse(content);
    } catch {
      throw new Error('OpenAI returned non-JSON response');
    }

    const validated = MenuAnalysisSchema.safeParse(parsed);
    if (!validated.success) {
      throw new Error(`Invalid AI response schema: ${validated.error.message}`);
    }

    return addSafetyWarnings(validated.data);
  }

  async healthCheck(): Promise<boolean> {
    try {
      const res = await fetch('https://api.openai.com/v1/models', {
        headers: { Authorization: `Bearer ${this.apiKey}` },
        signal: AbortSignal.timeout(5000),
      });
      return res.ok;
    } catch {
      return false;
    }
  }
}

function buildUserPrompt(request: AnalysisRequest): string {
  const parts = [
    `Analyze this Japanese restaurant menu image.`,
    `Target language for descriptions and translations: ${request.locale}`,
  ];

  if (request.dietaryPreferences.length > 0) {
    parts.push(`User dietary preferences: ${request.dietaryPreferences.join(', ')}`);
  }
  if (request.allergies.length > 0) {
    parts.push(`User allergies to check: ${request.allergies.join(', ')}`);
  }
  if (request.correctedOcrText) {
    parts.push(`Corrected OCR text from user: ${request.correctedOcrText}`);
  }

  parts.push(
    'Return ONLY a valid JSON object matching the MenuAnalysis schema. Do not include markdown or extra text.'
  );

  return parts.join('\n');
}
