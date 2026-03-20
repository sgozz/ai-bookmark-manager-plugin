import { describe, it, expect } from 'vitest';
import { computeAutoSaveScore, shouldAutoSave } from '@/lib/engine/auto-save';
import type { EngagementData } from '@/lib/types';

describe('computeAutoSaveScore', () => {
  it('returns 0 for no engagement', () => {
    const engagement: EngagementData = {
      timeSpentMs: 0,
      maxScrollDepth: 0,
      clickCount: 0,
      textSelections: 0,
    };
    expect(computeAutoSaveScore(engagement, 0)).toBe(0);
  });

  it('increases with time spent', () => {
    const low: EngagementData = { timeSpentMs: 20_000, maxScrollDepth: 0, clickCount: 0, textSelections: 0 };
    const high: EngagementData = { timeSpentMs: 90_000, maxScrollDepth: 0, clickCount: 0, textSelections: 0 };
    expect(computeAutoSaveScore(high, 0.5)).toBeGreaterThan(computeAutoSaveScore(low, 0.5));
  });

  it('increases with scroll depth', () => {
    const noScroll: EngagementData = { timeSpentMs: 30_000, maxScrollDepth: 0, clickCount: 0, textSelections: 0 };
    const scrolled: EngagementData = { timeSpentMs: 30_000, maxScrollDepth: 0.8, clickCount: 0, textSelections: 0 };
    expect(computeAutoSaveScore(scrolled, 0.5)).toBeGreaterThan(computeAutoSaveScore(noScroll, 0.5));
  });

  it('AI relevance has highest weight', () => {
    const engagement: EngagementData = { timeSpentMs: 30_000, maxScrollDepth: 0.5, clickCount: 2, textSelections: 0 };
    const lowAI = computeAutoSaveScore(engagement, 0.1);
    const highAI = computeAutoSaveScore(engagement, 0.9);
    expect(highAI - lowAI).toBeGreaterThan(0.3);
  });
});

describe('shouldAutoSave', () => {
  it('returns false for very short visits', () => {
    const engagement: EngagementData = { timeSpentMs: 5_000, maxScrollDepth: 1, clickCount: 10, textSelections: 5 };
    expect(shouldAutoSave(engagement, 1.0, 0.3)).toBe(false);
  });

  it('returns true for high engagement + relevance', () => {
    const engagement: EngagementData = { timeSpentMs: 120_000, maxScrollDepth: 0.9, clickCount: 5, textSelections: 2 };
    expect(shouldAutoSave(engagement, 0.9, 0.6)).toBe(true);
  });

  it('respects threshold', () => {
    const engagement: EngagementData = { timeSpentMs: 30_000, maxScrollDepth: 0.3, clickCount: 1, textSelections: 0 };
    expect(shouldAutoSave(engagement, 0.5, 0.9)).toBe(false);
    expect(shouldAutoSave(engagement, 0.5, 0.2)).toBe(true);
  });
});
