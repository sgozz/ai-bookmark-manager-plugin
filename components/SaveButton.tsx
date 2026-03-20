import { useState } from 'react';

interface SaveButtonProps {
  onSaved: () => void;
}

export function SaveButton({ onSaved }: SaveButtonProps) {
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  async function handleSave() {
    if (saving) return;
    setSaving(true);

    try {
      const [tab] = await browser.tabs.query({ active: true, currentWindow: true });
      if (!tab?.url || !tab?.title) return;

      await browser.runtime.sendMessage({
        type: 'SAVE_BOOKMARK',
        payload: { url: tab.url, title: tab.title },
      });

      setSaved(true);
      onSaved();
      setTimeout(() => setSaved(false), 2000);
    } catch (err) {
      console.error('Failed to save:', err);
    } finally {
      setSaving(false);
    }
  }

  return (
    <button
      onClick={handleSave}
      disabled={saving}
      className={`p-1.5 rounded-md transition-colors ${
        saved
          ? 'text-green-300 bg-green-500/20'
          : 'text-white/80 hover:text-white hover:bg-white/10'
      }`}
      title={saved ? 'Saved!' : 'Save current page'}
    >
      {saving ? (
        <div className="w-4 h-4 border-2 border-white/60 border-t-transparent rounded-full animate-spin" />
      ) : saved ? (
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
        </svg>
      ) : (
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
        </svg>
      )}
    </button>
  );
}
