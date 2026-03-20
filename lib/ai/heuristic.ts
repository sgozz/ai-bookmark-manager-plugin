import type { AIProvider, ClassificationResult, PageContent } from '../types';
import { getDomain } from '../utils/url';

const DOMAIN_CATEGORIES: Record<string, string> = {
  'github.com': 'Programming',
  'stackoverflow.com': 'Programming',
  'dev.to': 'Programming',
  'medium.com': 'Technology',
  'hackernews.com': 'Technology',
  'news.ycombinator.com': 'Technology',
  'arxiv.org': 'Science',
  'wikipedia.org': 'Reference',
  'youtube.com': 'Entertainment',
  'reddit.com': 'Social',
  'twitter.com': 'Social',
  'x.com': 'Social',
  'linkedin.com': 'Business',
  'amazon.com': 'Shopping',
  'bbc.com': 'News',
  'cnn.com': 'News',
  'nytimes.com': 'News',
  'reuters.com': 'News',
  'figma.com': 'Design',
  'dribbble.com': 'Design',
  'behance.net': 'Design',
  'coursera.org': 'Education',
  'udemy.com': 'Education',
  'khan academy.org': 'Education',
};

const KEYWORD_CATEGORIES: Record<string, string[]> = {
  Programming: ['code', 'programming', 'developer', 'api', 'javascript', 'python', 'typescript', 'react', 'vue', 'angular', 'rust', 'go', 'docker', 'kubernetes', 'git', 'database', 'sql'],
  Technology: ['tech', 'software', 'ai', 'machine learning', 'startup', 'saas', 'cloud', 'devops'],
  Science: ['research', 'study', 'paper', 'journal', 'experiment', 'biology', 'physics', 'chemistry'],
  News: ['news', 'breaking', 'report', 'politics', 'world', 'election'],
  Business: ['business', 'company', 'market', 'strategy', 'management', 'enterprise'],
  Finance: ['finance', 'invest', 'stock', 'crypto', 'trading', 'banking', 'money'],
  Design: ['design', 'ux', 'ui', 'figma', 'typography', 'color', 'layout', 'css'],
  Education: ['learn', 'tutorial', 'course', 'guide', 'how to', 'beginner', 'education'],
  Health: ['health', 'medical', 'fitness', 'nutrition', 'mental health', 'wellness'],
  Travel: ['travel', 'flight', 'hotel', 'destination', 'tourism'],
  Food: ['recipe', 'cooking', 'food', 'restaurant', 'cuisine'],
};

export class HeuristicProvider implements AIProvider {
  name = 'Heuristic';

  async isAvailable(): Promise<boolean> {
    return true; // Always available
  }

  async classify(pages: PageContent[]): Promise<ClassificationResult[]> {
    return pages.map(page => this.classifyOne(page));
  }

  private classifyOne(page: PageContent): ClassificationResult {
    const domain = getDomain(page.url);
    const text = `${page.title} ${page.metaDescription} ${page.headings.join(' ')} ${page.excerpt}`.toLowerCase();

    // Try domain match first
    for (const [d, cat] of Object.entries(DOMAIN_CATEGORIES)) {
      if (domain.includes(d)) {
        return {
          category: cat,
          tags: this.extractTags(text),
          description: page.metaDescription || page.title,
          relevanceScore: 0.5,
        };
      }
    }

    // Keyword matching
    let bestCategory = 'Other';
    let bestScore = 0;
    for (const [category, keywords] of Object.entries(KEYWORD_CATEGORIES)) {
      const matches = keywords.filter(kw => text.includes(kw)).length;
      const score = matches / keywords.length;
      if (score > bestScore) {
        bestScore = score;
        bestCategory = category;
      }
    }

    return {
      category: bestCategory,
      tags: this.extractTags(text),
      description: page.metaDescription || page.title,
      relevanceScore: Math.min(0.6, 0.3 + bestScore),
    };
  }

  private extractTags(text: string): string[] {
    const allKeywords = Object.values(KEYWORD_CATEGORIES).flat();
    return allKeywords
      .filter(kw => text.includes(kw))
      .slice(0, 5)
      .map(kw => kw.replace(/\s+/g, '-'));
  }
}
