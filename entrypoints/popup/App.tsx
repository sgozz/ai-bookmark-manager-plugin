import { useState, useEffect } from 'react';
import { useBookmarkStore } from '@/hooks/useBookmarks';
import { SearchBar } from '@/components/SearchBar';
import { BookmarkList } from '@/components/BookmarkList';
import { CategoryFilter } from '@/components/CategoryFilter';
import { SaveButton } from '@/components/SaveButton';
import { SettingsPanel } from '@/components/SettingsPanel';
import { OnboardingWizard } from '@/components/OnboardingWizard';
import type { Settings } from '@/lib/types';

type View = 'main' | 'settings';

export default function App() {
  const [view, setView] = useState<View>('main');
  const [settings, setSettings] = useState<Settings | null>(null);
  const { bookmarks, query, setQuery, category, setCategory, categories, loading, refresh } =
    useBookmarkStore();

  useEffect(() => {
    browser.runtime.sendMessage({ type: 'GET_SETTINGS' }).then(setSettings);
  }, []);

  if (settings && !settings.onboardingCompleted) {
    return (
      <OnboardingWizard
        onComplete={() => {
          browser.runtime.sendMessage({ type: 'GET_SETTINGS' }).then(setSettings);
        }}
      />
    );
  }

  if (view === 'settings') {
    return <SettingsPanel onBack={() => setView('main')} />;
  }

  return (
    <div className="flex flex-col h-[500px] bg-white">
      {/* Header */}
      <div className="flex items-center justify-between px-3 py-2 border-b border-gray-100 bg-gradient-to-r from-indigo-500 to-purple-500">
        <h1 className="text-sm font-semibold text-white">AI Bookmarks</h1>
        <div className="flex gap-1">
          <SaveButton onSaved={refresh} />
          <button
            onClick={() => setView('settings')}
            className="p-1.5 text-white/80 hover:text-white hover:bg-white/10 rounded-md transition-colors"
            title="Settings"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.066 2.573c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.573 1.066c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.066-2.573c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z"
              />
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
          </button>
        </div>
      </div>

      {/* Search */}
      <div className="px-3 py-2 border-b border-gray-100">
        <SearchBar value={query} onChange={setQuery} />
      </div>

      {/* Categories */}
      <CategoryFilter
        categories={categories}
        selected={category}
        onSelect={setCategory}
      />

      {/* Bookmark list */}
      <BookmarkList
        bookmarks={bookmarks}
        loading={loading}
        onDelete={async (id) => {
          await browser.runtime.sendMessage({ type: 'DELETE_BOOKMARK', payload: { id } });
          refresh();
        }}
      />
    </div>
  );
}
