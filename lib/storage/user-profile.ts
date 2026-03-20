import { storage } from '@wxt-dev/storage';
import type { UserProfile } from '../types';

const DEFAULT_PROFILE: UserProfile = {
  topCategories: [],
  dismissedUrls: [],
  autoSaveThreshold: 0.6,
};

const profileItem = storage.defineItem<UserProfile>(
  'local:userProfile',
  { fallback: DEFAULT_PROFILE },
);

export const userProfileStore = {
  async get(): Promise<UserProfile> {
    return profileItem.getValue();
  },

  async update(updates: Partial<UserProfile>): Promise<UserProfile> {
    const current = await profileItem.getValue();
    const updated = { ...current, ...updates };
    await profileItem.setValue(updated);
    return updated;
  },

  async recordCategory(category: string): Promise<void> {
    const profile = await profileItem.getValue();
    const existing = profile.topCategories.find(c => c.category === category);
    if (existing) {
      existing.count++;
      existing.weight = Math.min(1, existing.weight + 0.05);
    } else {
      profile.topCategories.push({ category, weight: 0.3, count: 1 });
    }
    // Keep top 20
    profile.topCategories.sort((a, b) => b.weight - a.weight);
    profile.topCategories = profile.topCategories.slice(0, 20);
    await profileItem.setValue(profile);
  },

  async dismissUrl(url: string): Promise<void> {
    const profile = await profileItem.getValue();
    if (!profile.dismissedUrls.includes(url)) {
      profile.dismissedUrls.push(url);
      // Keep last 500 dismissed
      if (profile.dismissedUrls.length > 500) {
        profile.dismissedUrls = profile.dismissedUrls.slice(-500);
      }
      await profileItem.setValue(profile);
    }
  },

  async isDismissed(url: string): Promise<boolean> {
    const profile = await profileItem.getValue();
    return profile.dismissedUrls.includes(url);
  },
};
