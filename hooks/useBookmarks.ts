import { useState, useEffect, useCallback } from 'react';
import type { SmartBookmark } from '@/lib/types';

export function useBookmarkStore() {
  const [bookmarks, setBookmarks] = useState<SmartBookmark[]>([]);
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('');
  const [categories, setCategories] = useState<{ category: string; count: number }[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchBookmarks = useCallback(async () => {
    setLoading(true);
    try {
      const results = await browser.runtime.sendMessage({
        type: 'GET_BOOKMARKS',
        payload: { query, category: category || undefined },
      });
      setBookmarks(results || []);
    } catch (err) {
      console.error('Failed to fetch bookmarks:', err);
      setBookmarks([]);
    } finally {
      setLoading(false);
    }
  }, [query, category]);

  const fetchCategories = useCallback(async () => {
    try {
      const all = await browser.runtime.sendMessage({
        type: 'GET_BOOKMARKS',
        payload: {},
      });
      if (!Array.isArray(all)) return;
      const counts = new Map<string, number>();
      for (const b of all as SmartBookmark[]) {
        counts.set(b.category, (counts.get(b.category) ?? 0) + 1);
      }
      setCategories(
        [...counts.entries()]
          .map(([cat, count]) => ({ category: cat, count }))
          .sort((a, b) => b.count - a.count),
      );
    } catch {
      // ignore
    }
  }, []);

  useEffect(() => {
    fetchBookmarks();
  }, [fetchBookmarks]);

  useEffect(() => {
    fetchCategories();
  }, [fetchCategories]);

  const refresh = useCallback(() => {
    fetchBookmarks();
    fetchCategories();
  }, [fetchBookmarks, fetchCategories]);

  return { bookmarks, query, setQuery, category, setCategory, categories, loading, refresh };
}
