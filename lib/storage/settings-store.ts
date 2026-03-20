import { storage } from '@wxt-dev/storage';
import { DEFAULT_SETTINGS, type Settings } from '../types';

const settingsItem = storage.defineItem<Settings>(
  'local:settings',
  { fallback: DEFAULT_SETTINGS },
);

export const settingsStore = {
  async get(): Promise<Settings> {
    return settingsItem.getValue();
  },

  async update(updates: Partial<Settings>): Promise<Settings> {
    const current = await settingsItem.getValue();
    const updated = { ...current, ...updates };
    await settingsItem.setValue(updated);
    return updated;
  },

  onChange(callback: (newValue: Settings) => void): void {
    settingsItem.watch(callback);
  },
};
