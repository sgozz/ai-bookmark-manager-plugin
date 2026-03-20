import type { EngagementData } from '../types';

export class EngagementTracker {
  private startTime = Date.now();
  private maxScroll = 0;
  private clicks = 0;
  private selections = 0;
  private active = true;

  constructor() {
    this.setupListeners();
  }

  private setupListeners(): void {
    document.addEventListener('click', () => { this.clicks++; });
    document.addEventListener('selectionchange', () => {
      const sel = window.getSelection();
      if (sel && sel.toString().trim().length > 0) {
        this.selections++;
      }
    });
    window.addEventListener('scroll', () => {
      const scrollPercent = window.scrollY / (document.documentElement.scrollHeight - window.innerHeight);
      this.maxScroll = Math.max(this.maxScroll, isFinite(scrollPercent) ? scrollPercent : 0);
    });

    // Track visibility
    document.addEventListener('visibilitychange', () => {
      this.active = !document.hidden;
    });
  }

  getSnapshot(): EngagementData {
    return {
      timeSpentMs: this.active ? Date.now() - this.startTime : 0,
      maxScrollDepth: Math.min(1, this.maxScroll),
      clickCount: this.clicks,
      textSelections: this.selections,
    };
  }
}
