import type { AIProvider, ClassificationResult, PageContent } from '../types';

let providers: AIProvider[] = [];

export function registerProviders(list: AIProvider[]): void {
  providers = list;
}

export async function classifyPages(pages: PageContent[]): Promise<ClassificationResult[]> {
  for (const provider of providers) {
    try {
      const available = await provider.isAvailable();
      if (!available) continue;
      console.log(`[AI] Using provider: ${provider.name}`);
      return await provider.classify(pages);
    } catch (err) {
      console.warn(`[AI] Provider ${provider.name} failed:`, err);
    }
  }
  throw new Error('All AI providers failed');
}

export async function classifySingle(page: PageContent): Promise<ClassificationResult> {
  const results = await classifyPages([page]);
  return results[0];
}
