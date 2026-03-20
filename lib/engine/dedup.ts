import { normalizeUrl } from '../utils/url';
import { hashContent } from '../utils/hash';
import { bookmarkStore } from '../storage/bookmark-store';

export async function isDuplicate(url: string, contentSnippet?: string): Promise<{ isDup: boolean; existingId?: string }> {
  const normalized = normalizeUrl(url);

  // Check by URL
  const existing = await bookmarkStore.findByUrl(normalized);
  if (existing) {
    return { isDup: true, existingId: existing.id };
  }

  // Check by content hash if available
  if (contentSnippet) {
    const hash = await hashContent(contentSnippet);
    const all = await bookmarkStore.getAll();
    const match = all.find(b => b.contentHash === hash);
    if (match) {
      return { isDup: true, existingId: match.id };
    }
  }

  return { isDup: false };
}

export async function getContentHash(title: string, excerpt: string): Promise<string> {
  return hashContent(`${title}::${excerpt}`);
}
