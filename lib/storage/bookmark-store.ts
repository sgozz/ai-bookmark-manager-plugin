import { storage } from '@wxt-dev/storage';
import type { SmartBookmark, StorageSchema } from '../types';

const bookmarksItem = storage.defineItem<StorageSchema['bookmarks']>(
  'local:bookmarks',
  { fallback: {} },
);

export const bookmarkStore = {
  async getAll(): Promise<SmartBookmark[]> {
    const map = await bookmarksItem.getValue();
    return Object.values(map).sort((a, b) => b.createdAt - a.createdAt);
  },

  async getById(id: string): Promise<SmartBookmark | null> {
    const map = await bookmarksItem.getValue();
    return map[id] ?? null;
  },

  async findByUrl(url: string): Promise<SmartBookmark | null> {
    const map = await bookmarksItem.getValue();
    return Object.values(map).find(b => b.url === url) ?? null;
  },

  async save(bookmark: SmartBookmark): Promise<void> {
    const map = await bookmarksItem.getValue();
    map[bookmark.id] = bookmark;
    await bookmarksItem.setValue(map);
  },

  async update(id: string, updates: Partial<SmartBookmark>): Promise<SmartBookmark | null> {
    const map = await bookmarksItem.getValue();
    const existing = map[id];
    if (!existing) return null;
    const updated = { ...existing, ...updates };
    map[id] = updated;
    await bookmarksItem.setValue(map);
    return updated;
  },

  async delete(id: string): Promise<boolean> {
    const map = await bookmarksItem.getValue();
    if (!map[id]) return false;
    delete map[id];
    await bookmarksItem.setValue(map);
    return true;
  },

  async search(query: string, category?: string): Promise<SmartBookmark[]> {
    const all = await this.getAll();
    const q = query.toLowerCase();
    return all.filter(b => {
      if (category && b.category !== category) return false;
      if (!q) return true;
      return (
        b.title.toLowerCase().includes(q) ||
        b.description.toLowerCase().includes(q) ||
        b.url.toLowerCase().includes(q) ||
        b.tags.some(t => t.toLowerCase().includes(q)) ||
        b.category.toLowerCase().includes(q)
      );
    });
  },

  async getByCategory(category: string): Promise<SmartBookmark[]> {
    const all = await this.getAll();
    return all.filter(b => b.category === category);
  },

  async getCategories(): Promise<{ category: string; count: number }[]> {
    const all = await this.getAll();
    const counts = new Map<string, number>();
    for (const b of all) {
      counts.set(b.category, (counts.get(b.category) ?? 0) + 1);
    }
    return [...counts.entries()]
      .map(([category, count]) => ({ category, count }))
      .sort((a, b) => b.count - a.count);
  },

  async incrementVisit(id: string): Promise<void> {
    const map = await bookmarksItem.getValue();
    const b = map[id];
    if (!b) return;
    b.visitCount++;
    b.lastVisited = Date.now();
    await bookmarksItem.setValue(map);
  },

  async count(): Promise<number> {
    const map = await bookmarksItem.getValue();
    return Object.keys(map).length;
  },
};
