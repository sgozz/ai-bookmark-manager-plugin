import { useState, useEffect } from 'react';
import type { Settings } from '@/lib/types';

interface SettingsPanelProps {
  onBack: () => void;
}

export function SettingsPanel({ onBack }: SettingsPanelProps) {
  const [settings, setSettings] = useState<Settings | null>(null);
  const [saved, setSaved] = useState(false);
  const [excludedInput, setExcludedInput] = useState('');

  useEffect(() => {
    browser.runtime.sendMessage({ type: 'GET_SETTINGS' }).then((s: Settings) => {
      setSettings(s);
      setExcludedInput(s.excludedDomains.join(', '));
    });
  }, []);

  async function saveSettings(updates: Partial<Settings>) {
    const updated = await browser.runtime.sendMessage({
      type: 'UPDATE_SETTINGS',
      payload: updates,
    });
    setSettings(updated);
    setSaved(true);
    setTimeout(() => setSaved(false), 1500);
  }

  if (!settings) return null;

  return (
    <div className="flex flex-col h-[500px] bg-white">
      {/* Header */}
      <div className="flex items-center gap-2 px-3 py-2 border-b border-gray-100 bg-gradient-to-r from-indigo-500 to-purple-500">
        <button
          onClick={onBack}
          className="p-1 text-white/80 hover:text-white hover:bg-white/10 rounded-md transition-colors"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
        </button>
        <h1 className="text-sm font-semibold text-white">Settings</h1>
        {saved && <span className="text-xs text-green-200 ml-auto">Saved</span>}
      </div>

      <div className="flex-1 overflow-y-auto p-3 space-y-4">
        {/* API Keys */}
        <section>
          <h2 className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">AI Providers</h2>

          <label className="block mb-3">
            <span className="text-xs text-gray-600">Gemini API Key</span>
            <input
              type="password"
              value={settings.geminiApiKey}
              onChange={(e) => {
                setSettings({ ...settings, geminiApiKey: e.target.value });
              }}
              onBlur={() => saveSettings({ geminiApiKey: settings.geminiApiKey })}
              placeholder="AIza..."
              className="mt-1 w-full px-2.5 py-1.5 text-xs border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500/30"
            />
            <span className="text-[10px] text-gray-400 mt-0.5 block">
              Free: 15 RPM, 1000 req/day
            </span>
          </label>

          <label className="block">
            <span className="text-xs text-gray-600">Groq API Key (fallback)</span>
            <input
              type="password"
              value={settings.groqApiKey}
              onChange={(e) => {
                setSettings({ ...settings, groqApiKey: e.target.value });
              }}
              onBlur={() => saveSettings({ groqApiKey: settings.groqApiKey })}
              placeholder="gsk_..."
              className="mt-1 w-full px-2.5 py-1.5 text-xs border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500/30"
            />
          </label>
        </section>

        {/* Auto-Save */}
        <section>
          <h2 className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">Auto-Save</h2>

          <label className="flex items-center justify-between mb-3">
            <span className="text-xs text-gray-600">Enable auto-save</span>
            <button
              onClick={() => saveSettings({ autoSaveEnabled: !settings.autoSaveEnabled })}
              className={`relative w-9 h-5 rounded-full transition-colors ${
                settings.autoSaveEnabled ? 'bg-indigo-500' : 'bg-gray-300'
              }`}
            >
              <span
                className={`absolute top-0.5 w-4 h-4 bg-white rounded-full shadow transition-transform ${
                  settings.autoSaveEnabled ? 'left-4.5' : 'left-0.5'
                }`}
              />
            </button>
          </label>

          <label className="block mb-3">
            <div className="flex justify-between">
              <span className="text-xs text-gray-600">Sensitivity</span>
              <span className="text-xs text-gray-400">{Math.round(settings.autoSaveThreshold * 100)}%</span>
            </div>
            <input
              type="range"
              min="0.2"
              max="0.9"
              step="0.05"
              value={settings.autoSaveThreshold}
              onChange={(e) => {
                const val = parseFloat(e.target.value);
                setSettings({ ...settings, autoSaveThreshold: val });
              }}
              onMouseUp={() => saveSettings({ autoSaveThreshold: settings.autoSaveThreshold })}
              className="mt-1 w-full accent-indigo-500"
            />
            <div className="flex justify-between text-[10px] text-gray-400">
              <span>Save more</span>
              <span>Save less</span>
            </div>
          </label>
        </section>

        {/* Excluded Domains */}
        <section>
          <h2 className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">Excluded Domains</h2>
          <textarea
            value={excludedInput}
            onChange={(e) => setExcludedInput(e.target.value)}
            onBlur={() => {
              const domains = excludedInput
                .split(',')
                .map(d => d.trim())
                .filter(Boolean);
              saveSettings({ excludedDomains: domains });
            }}
            placeholder="e.g. mail.google.com, slack.com"
            rows={3}
            className="w-full px-2.5 py-1.5 text-xs border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500/30 resize-none"
          />
          <span className="text-[10px] text-gray-400">
            Comma-separated. Pages on these domains won't be auto-saved.
          </span>
        </section>
      </div>
    </div>
  );
}
