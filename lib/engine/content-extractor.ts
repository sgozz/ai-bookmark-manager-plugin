import type { PageContent } from '../types';

export function extractPageContent(): PageContent {
  const url = window.location.href;
  const title = document.title || '';

  const metaDesc = document.querySelector('meta[name="description"]');
  const ogDesc = document.querySelector('meta[property="og:description"]');
  const metaDescription = (metaDesc?.getAttribute('content') || ogDesc?.getAttribute('content') || '').slice(0, 300);

  const headingElements = document.querySelectorAll('h1, h2, h3');
  const headings = Array.from(headingElements)
    .map(el => el.textContent?.trim() || '')
    .filter(Boolean)
    .slice(0, 10);

  // Extract text excerpt from main content
  const article = document.querySelector('article, main, [role="main"]');
  const contentRoot = article || document.body;
  const paragraphs = contentRoot.querySelectorAll('p');
  const excerpt = Array.from(paragraphs)
    .map(p => p.textContent?.trim() || '')
    .filter(t => t.length > 30)
    .slice(0, 3)
    .join(' ')
    .slice(0, 300);

  return { url, title, metaDescription, headings, excerpt };
}
