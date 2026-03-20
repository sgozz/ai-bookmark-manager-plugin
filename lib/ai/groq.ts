import type { AIProvider, ClassificationResult, PageContent } from '../types';
import { buildClassificationPrompt } from './prompts';
import { settingsStore } from '../storage/settings-store';

export class GroqProvider implements AIProvider {
  name = 'Groq';

  async isAvailable(): Promise<boolean> {
    const settings = await settingsStore.get();
    return !!settings.groqApiKey;
  }

  async classify(pages: PageContent[]): Promise<ClassificationResult[]> {
    const settings = await settingsStore.get();
    const prompt = buildClassificationPrompt(pages);

    const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${settings.groqApiKey}`,
      },
      body: JSON.stringify({
        model: 'llama-3.3-70b-versatile',
        messages: [
          { role: 'system', content: 'You are a bookmark classifier. Respond only with valid JSON.' },
          { role: 'user', content: prompt },
        ],
        temperature: 0.1,
        max_tokens: 1024,
        response_format: { type: 'json_object' },
      }),
    });

    if (!response.ok) {
      const err = await response.text();
      throw new Error(`Groq API error ${response.status}: ${err}`);
    }

    const data = await response.json();
    const text = data.choices?.[0]?.message?.content;
    if (!text) throw new Error('Empty Groq response');

    const parsed = JSON.parse(text);
    // Groq with json_object may wrap in an object
    const results: ClassificationResult[] = Array.isArray(parsed) ? parsed : parsed.results || parsed.pages || [parsed];

    return results.map(r => ({
      category: r.category || 'Other',
      tags: (r.tags || []).slice(0, 5),
      description: r.description || '',
      relevanceScore: Math.max(0, Math.min(1, r.relevanceScore ?? 0.5)),
    }));
  }
}
