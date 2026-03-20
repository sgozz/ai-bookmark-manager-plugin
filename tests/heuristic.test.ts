import { describe, it, expect } from 'vitest';
import { HeuristicProvider } from '@/lib/ai/heuristic';
import type { PageContent } from '@/lib/types';

describe('HeuristicProvider', () => {
  const provider = new HeuristicProvider();

  it('is always available', async () => {
    expect(await provider.isAvailable()).toBe(true);
  });

  it('classifies GitHub pages as Programming', async () => {
    const page: PageContent = {
      url: 'https://github.com/user/repo',
      title: 'user/repo: A cool project',
      metaDescription: 'A cool open source project',
      headings: ['README'],
      excerpt: 'This is a cool project for developers',
    };
    const [result] = await provider.classify([page]);
    expect(result.category).toBe('Programming');
  });

  it('classifies YouTube as Entertainment', async () => {
    const page: PageContent = {
      url: 'https://youtube.com/watch?v=abc',
      title: 'Funny Video',
      metaDescription: 'A funny video',
      headings: [],
      excerpt: '',
    };
    const [result] = await provider.classify([page]);
    expect(result.category).toBe('Entertainment');
  });

  it('classifies by keywords when domain unknown', async () => {
    const page: PageContent = {
      url: 'https://myblog.com/post/react-hooks-deep-dive',
      title: 'Deep Dive into React Hooks and TypeScript',
      metaDescription: 'Advanced React hooks patterns with code examples',
      headings: ['React Hooks', 'useState', 'useEffect'],
      excerpt: 'React hooks are the foundation of modern JavaScript and TypeScript code. In this article we explore api patterns for developer productivity.',
    };
    const [result] = await provider.classify([page]);
    expect(result.category).toBe('Programming');
  });

  it('falls back to Other for unrecognized content', async () => {
    const page: PageContent = {
      url: 'https://randomsite.xyz/page',
      title: 'Random Page',
      metaDescription: '',
      headings: [],
      excerpt: '',
    };
    const [result] = await provider.classify([page]);
    expect(result.category).toBe('Other');
  });

  it('returns max 5 tags', async () => {
    const page: PageContent = {
      url: 'https://techblog.com/everything',
      title: 'Everything about programming and code and developer and api and javascript and python and react and vue and angular and rust',
      metaDescription: 'tech software ai machine learning',
      headings: [],
      excerpt: 'code programming developer api javascript python typescript react vue angular rust go docker kubernetes git database sql',
    };
    const [result] = await provider.classify([page]);
    expect(result.tags.length).toBeLessThanOrEqual(5);
  });
});
