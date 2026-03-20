import type { AIProvider, ClassificationResult, PageContent } from '../types';
import { buildClassificationPrompt } from './prompts';
import { settingsStore } from '../storage/settings-store';

export class GeminiProvider implements AIProvider {
  name = 'Gemini';

  async isAvailable(): Promise<boolean> {
    const settings = await settingsStore.get();
    return !!settings.geminiApiKey;
  }

  async classify(pages: PageContent[]): Promise<ClassificationResult[]> {
    const settings = await settingsStore.get();
    const prompt = buildClassificationPrompt(pages);

    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-lite:generateContent?key=${settings.geminiApiKey}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: {
            temperature: 0.1,
            maxOutputTokens: 1024,
            responseMimeType: 'application/json',
          },
        }),
      },
    );

    if (!response.ok) {
      const err = await response.text();
      throw new Error(`Gemini API error ${response.status}: ${err}`);
    }

    const data = await response.json();
    const text = data.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!text) throw new Error('Empty Gemini response');

    const results: ClassificationResult[] = JSON.parse(text);
    return results.map(r => ({
      category: r.category || 'Other',
      tags: (r.tags || []).slice(0, 5),
      description: r.description || '',
      relevanceScore: Math.max(0, Math.min(1, r.relevanceScore ?? 0.5)),
    }));
  }
}
