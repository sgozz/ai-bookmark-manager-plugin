import type { PageContent } from '../types';
import { CATEGORIES } from '../types';

export function buildClassificationPrompt(pages: PageContent[]): string {
  const categoriesList = CATEGORIES.join(', ');

  const pagesBlock = pages
    .map(
      (p, i) =>
        `[Page ${i + 1}]\nURL: ${p.url}\nTitle: ${p.title}\nMeta: ${p.metaDescription}\nHeadings: ${p.headings.slice(0, 5).join(' | ')}\nExcerpt: ${p.excerpt.slice(0, 300)}`,
    )
    .join('\n\n');

  return `You are a bookmark classifier. For each page, provide:
- category: one of [${categoriesList}]
- tags: up to 5 relevant tags (lowercase, no spaces, use hyphens)
- description: 1-2 sentence summary of what this page is about
- relevanceScore: 0.0-1.0 how useful this page is as a bookmark

Respond with a JSON array of objects. One object per page, in the same order.
Example: [{"category":"Technology","tags":["react","frontend","hooks"],"description":"Guide to React hooks patterns.","relevanceScore":0.85}]

${pagesBlock}

Respond ONLY with the JSON array, no markdown fences or explanation.`;
}
