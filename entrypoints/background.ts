import { defineBackground } from 'wxt/utils/define-background';
import { bookmarkStore } from '@/lib/storage/bookmark-store';
import { settingsStore } from '@/lib/storage/settings-store';
import { userProfileStore } from '@/lib/storage/user-profile';
import { runMigrations } from '@/lib/storage/migrations';
import { registerProviders, classifySingle } from '@/lib/ai/provider';
import { GeminiProvider } from '@/lib/ai/gemini';
import { GroqProvider } from '@/lib/ai/groq';
import { HeuristicProvider } from '@/lib/ai/heuristic';
import { aiRateLimiter } from '@/lib/ai/rate-limiter';
import { normalizeUrl, getFaviconUrl } from '@/lib/utils/url';
import { generateId } from '@/lib/utils/id';
import { isDuplicate, getContentHash } from '@/lib/engine/dedup';
import { isTransientPage, isExcludedDomain } from '@/lib/engine/transient-filter';
import { shouldAutoSave } from '@/lib/engine/auto-save';
import type { Message, PageContent, SmartBookmark, EngagementData } from '@/lib/types';

export default defineBackground(() => {
  // Initialize AI providers (fallback chain)
  registerProviders([new GeminiProvider(), new GroqProvider(), new HeuristicProvider()]);

  // Run migrations on install
  runMigrations().catch(console.error);

  // Track engagement per tab
  const tabEngagement = new Map<number, EngagementData>();

  // Message handler
  browser.runtime.onMessage.addListener((message: Message, sender) => {
    return handleMessage(message, sender);
  });

  async function handleMessage(message: Message, sender: chrome.runtime.MessageSender): Promise<unknown> {
    switch (message.type) {
      case 'SAVE_BOOKMARK': {
        return saveBookmarkManual(message.payload.url, message.payload.title, sender.tab?.id);
      }
      case 'ENGAGEMENT_UPDATE': {
        tabEngagement.set(message.payload.tabId, message.payload.data);
        return { ok: true };
      }
      case 'GET_BOOKMARKS': {
        const { query = '', category } = message.payload ?? {};
        return bookmarkStore.search(query, category);
      }
      case 'DELETE_BOOKMARK': {
        return bookmarkStore.delete(message.payload.id);
      }
      case 'EXTRACT_CONTENT': {
        // Content script handles this directly
        return null;
      }
      case 'GET_SETTINGS': {
        return settingsStore.get();
      }
      case 'UPDATE_SETTINGS': {
        return settingsStore.update(message.payload);
      }
      case 'UNDO_AUTO_SAVE': {
        const deleted = await bookmarkStore.delete(message.payload.id);
        if (deleted) {
          const bookmark = await bookmarkStore.getById(message.payload.id);
          if (bookmark) await userProfileStore.dismissUrl(bookmark.url);
        }
        return { ok: deleted };
      }
      default:
        return null;
    }
  }

  async function saveBookmarkManual(url: string, title: string, tabId?: number): Promise<SmartBookmark> {
    const normalizedUrl = normalizeUrl(url);

    // Check for duplicate
    const dup = await isDuplicate(normalizedUrl);
    if (dup.isDup && dup.existingId) {
      await bookmarkStore.incrementVisit(dup.existingId);
      const existing = await bookmarkStore.getById(dup.existingId);
      if (existing) return existing;
    }

    // Extract content from tab
    let pageContent: PageContent = {
      url: normalizedUrl,
      title,
      metaDescription: '',
      headings: [],
      excerpt: '',
    };

    if (tabId) {
      try {
        const extracted = await browser.tabs.sendMessage(tabId, { type: 'EXTRACT_CONTENT' });
        if (extracted) pageContent = extracted;
      } catch {
        // Content script may not be injected yet
      }
    }

    // Classify with AI (rate limited, high priority for manual saves)
    const classification = await aiRateLimiter.execute(
      () => classifySingle(pageContent),
      10, // high priority
    );

    const contentHash = await getContentHash(title, pageContent.excerpt);

    const bookmark: SmartBookmark = {
      id: generateId(),
      url: normalizedUrl,
      title,
      description: classification.description,
      favicon: getFaviconUrl(normalizedUrl),
      category: classification.category,
      tags: classification.tags,
      relevanceScore: classification.relevanceScore,
      engagement: tabEngagement.get(tabId ?? -1) ?? {
        timeSpentMs: 0,
        maxScrollDepth: 0,
        clickCount: 0,
        textSelections: 0,
      },
      createdAt: Date.now(),
      lastVisited: Date.now(),
      visitCount: 1,
      source: 'manual',
      contentHash,
    };

    await bookmarkStore.save(bookmark);
    await userProfileStore.recordCategory(bookmark.category);

    // Update badge
    const count = await bookmarkStore.count();
    browser.action.setBadgeText({ text: count > 0 ? String(count) : '' });
    browser.action.setBadgeBackgroundColor({ color: '#6366f1' });

    return bookmark;
  }

  // Auto-save: check tabs when they're updated or unloaded
  browser.tabs.onRemoved.addListener(async (tabId) => {
    const engagement = tabEngagement.get(tabId);
    if (!engagement) return;
    tabEngagement.delete(tabId);

    // We can't get tab info after removal, so skip auto-save on tab close
    // Auto-save is triggered by engagement updates instead
  });

  // Periodic auto-save check
  async function checkAutoSave(tabId: number, url: string, title: string): Promise<void> {
    const settings = await settingsStore.get();
    if (!settings.autoSaveEnabled) return;

    if (isTransientPage(url)) return;
    if (isExcludedDomain(url, settings.excludedDomains)) return;

    const normalizedUrl = normalizeUrl(url);
    const dup = await isDuplicate(normalizedUrl);
    if (dup.isDup) return;

    const dismissed = await userProfileStore.isDismissed(normalizedUrl);
    if (dismissed) return;

    const engagement = tabEngagement.get(tabId);
    if (!engagement) return;

    // Get AI relevance (use heuristic for auto-save to avoid burning API quota)
    const pageContent: PageContent = {
      url: normalizedUrl,
      title,
      metaDescription: '',
      headings: [],
      excerpt: '',
    };

    try {
      const extracted = await browser.tabs.sendMessage(tabId, { type: 'EXTRACT_CONTENT' });
      if (extracted) {
        pageContent.metaDescription = extracted.metaDescription;
        pageContent.headings = extracted.headings;
        pageContent.excerpt = extracted.excerpt;
      }
    } catch {
      // Content script not available
    }

    // Use rate-limited AI classification (low priority for auto)
    const classification = await aiRateLimiter.execute(
      () => classifySingle(pageContent),
      1, // low priority
    );

    if (!shouldAutoSave(engagement, classification.relevanceScore, settings.autoSaveThreshold)) return;

    const contentHash = await getContentHash(title, pageContent.excerpt);

    const bookmark: SmartBookmark = {
      id: generateId(),
      url: normalizedUrl,
      title,
      description: classification.description,
      favicon: getFaviconUrl(normalizedUrl),
      category: classification.category,
      tags: classification.tags,
      relevanceScore: classification.relevanceScore,
      engagement,
      createdAt: Date.now(),
      lastVisited: Date.now(),
      visitCount: 1,
      source: 'auto',
      contentHash,
    };

    await bookmarkStore.save(bookmark);
    await userProfileStore.recordCategory(bookmark.category);

    // Update badge
    const count = await bookmarkStore.count();
    browser.action.setBadgeText({ text: count > 0 ? String(count) : '' });
    browser.action.setBadgeBackgroundColor({ color: '#6366f1' });

    console.log(`[AutoSave] Saved: ${title} (${bookmark.category})`);
  }

  // Listen for engagement updates and trigger auto-save checks
  browser.runtime.onMessage.addListener((message: Message, sender) => {
    if (message.type === 'ENGAGEMENT_UPDATE' && sender.tab?.url && sender.tab?.title) {
      // Debounce: only check every 30 seconds of engagement
      const engagement = message.payload.data;
      if (engagement.timeSpentMs > 0 && engagement.timeSpentMs % 30000 < 10000) {
        checkAutoSave(message.payload.tabId, sender.tab.url, sender.tab.title);
      }
    }
  });

  // Keyboard shortcut
  browser.commands.onCommand.addListener(async (command) => {
    if (command === 'save-bookmark') {
      const [tab] = await browser.tabs.query({ active: true, currentWindow: true });
      if (tab?.url && tab?.title && tab.id) {
        await saveBookmarkManual(tab.url, tab.title, tab.id);
      }
    }
  });

  console.log('[AI Bookmark Manager] Background service worker initialized');
});
