// === Data Models ===

export interface SmartBookmark {
  id: string;
  url: string;
  title: string;
  description: string;
  favicon: string;
  category: string;
  tags: string[];
  relevanceScore: number;
  engagement: EngagementData;
  createdAt: number;
  lastVisited: number;
  visitCount: number;
  source: 'auto' | 'manual';
  contentHash: string;
}

export interface EngagementData {
  timeSpentMs: number;
  maxScrollDepth: number;
  clickCount: number;
  textSelections: number;
}

export interface UserProfile {
  topCategories: CategoryWeight[];
  dismissedUrls: string[];
  autoSaveThreshold: number;
}

export interface CategoryWeight {
  category: string;
  weight: number;
  count: number;
}

// === AI Types ===

export interface PageContent {
  url: string;
  title: string;
  metaDescription: string;
  headings: string[];
  excerpt: string;
}

export interface ClassificationResult {
  category: string;
  tags: string[];
  description: string;
  relevanceScore: number;
}

export interface AIProvider {
  name: string;
  classify(pages: PageContent[]): Promise<ClassificationResult[]>;
  isAvailable(): Promise<boolean>;
}

// === Settings ===

export interface Settings {
  geminiApiKey: string;
  groqApiKey: string;
  autoSaveEnabled: boolean;
  autoSaveThreshold: number;
  excludedDomains: string[];
  onboardingCompleted: boolean;
}

export const DEFAULT_SETTINGS: Settings = {
  geminiApiKey: '',
  groqApiKey: '',
  autoSaveEnabled: true,
  autoSaveThreshold: 0.6,
  excludedDomains: [],
  onboardingCompleted: false,
};

// === Messaging ===

export type Message =
  | { type: 'SAVE_BOOKMARK'; payload: { url: string; title: string } }
  | { type: 'ENGAGEMENT_UPDATE'; payload: { tabId: number; data: EngagementData } }
  | { type: 'GET_BOOKMARKS'; payload?: { query?: string; category?: string } }
  | { type: 'DELETE_BOOKMARK'; payload: { id: string } }
  | { type: 'EXTRACT_CONTENT'; payload?: undefined }
  | { type: 'GET_SETTINGS' }
  | { type: 'UPDATE_SETTINGS'; payload: Partial<Settings> }
  | { type: 'UNDO_AUTO_SAVE'; payload: { id: string } };

// === Storage Schema ===

export interface StorageSchema {
  bookmarks: Record<string, SmartBookmark>;
  userProfile: UserProfile;
  settings: Settings;
  schemaVersion: number;
}

export const CURRENT_SCHEMA_VERSION = 1;

// === Categories ===

export const CATEGORIES = [
  'Technology',
  'Programming',
  'Science',
  'News',
  'Business',
  'Finance',
  'Design',
  'Education',
  'Entertainment',
  'Health',
  'Travel',
  'Food',
  'Shopping',
  'Social',
  'Reference',
  'Tools',
  'Other',
] as const;

export type Category = (typeof CATEGORIES)[number];
