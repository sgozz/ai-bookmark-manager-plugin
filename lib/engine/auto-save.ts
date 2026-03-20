import type { EngagementData } from '../types';

interface AutoSaveScoreWeights {
  time: number;
  scroll: number;
  interaction: number;
  contentAI: number;
}

const DEFAULT_WEIGHTS: AutoSaveScoreWeights = {
  time: 0.25,
  scroll: 0.20,
  interaction: 0.15,
  contentAI: 0.40,
};

// Minimum thresholds to consider engagement meaningful
const MIN_TIME_MS = 15_000; // 15 seconds
const HIGH_TIME_MS = 120_000; // 2 minutes
const MIN_SCROLL = 0.1;

export function computeAutoSaveScore(
  engagement: EngagementData,
  aiRelevance: number = 0.5,
  weights = DEFAULT_WEIGHTS,
): number {
  // Time score: 0 below 15s, linear up to 1 at 2min
  const timeScore =
    engagement.timeSpentMs < MIN_TIME_MS
      ? 0
      : Math.min(1, (engagement.timeSpentMs - MIN_TIME_MS) / (HIGH_TIME_MS - MIN_TIME_MS));

  // Scroll score: 0 below 10%, then proportional
  const scrollScore =
    engagement.maxScrollDepth < MIN_SCROLL
      ? 0
      : Math.min(1, engagement.maxScrollDepth);

  // Interaction score: based on clicks and selections
  const interactionScore = Math.min(
    1,
    (engagement.clickCount * 0.15) + (engagement.textSelections * 0.25),
  );

  return (
    weights.time * timeScore +
    weights.scroll * scrollScore +
    weights.interaction * interactionScore +
    weights.contentAI * aiRelevance
  );
}

export function shouldAutoSave(
  engagement: EngagementData,
  aiRelevance: number,
  threshold: number,
): boolean {
  // Hard minimum: must have spent at least 15 seconds
  if (engagement.timeSpentMs < MIN_TIME_MS) return false;

  const score = computeAutoSaveScore(engagement, aiRelevance);
  return score >= threshold;
}
