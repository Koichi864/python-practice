import type { MenuVisionProvider } from './providers/base';
import { MockMenuVisionProvider } from './providers/mock';
import { OpenAIMenuVisionProvider } from './providers/openai';

export function getMenuVisionProvider(): MenuVisionProvider {
  const provider = process.env.AI_PROVIDER ?? 'mock';
  const apiKey = process.env.AI_API_KEY ?? '';
  const model = process.env.AI_MODEL ?? 'gpt-4o';

  if (provider === 'openai' && apiKey) {
    return new OpenAIMenuVisionProvider(apiKey, model);
  }

  // Fallback to mock when no API key is set
  return new MockMenuVisionProvider();
}
