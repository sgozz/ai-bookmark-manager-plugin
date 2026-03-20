import { describe, it, expect } from 'vitest';
import { normalizeUrl, getDomain, getFaviconUrl } from '@/lib/utils/url';

describe('normalizeUrl', () => {
  it('removes tracking params', () => {
    expect(normalizeUrl('https://example.com/page?utm_source=twitter&utm_medium=social&id=123'))
      .toBe('https://example.com/page?id=123');
  });

  it('removes fbclid', () => {
    expect(normalizeUrl('https://example.com/post?fbclid=abc123'))
      .toBe('https://example.com/post');
  });

  it('removes trailing slash', () => {
    expect(normalizeUrl('https://example.com/page/'))
      .toBe('https://example.com/page');
  });

  it('removes hash', () => {
    expect(normalizeUrl('https://example.com/page#section'))
      .toBe('https://example.com/page');
  });

  it('keeps non-tracking params', () => {
    expect(normalizeUrl('https://example.com/search?q=test&page=2'))
      .toBe('https://example.com/search?q=test&page=2');
  });

  it('handles root path', () => {
    expect(normalizeUrl('https://example.com/'))
      .toBe('https://example.com/');
  });

  it('returns raw string for invalid URLs', () => {
    expect(normalizeUrl('not-a-url')).toBe('not-a-url');
  });
});

describe('getDomain', () => {
  it('extracts hostname', () => {
    expect(getDomain('https://www.example.com/path')).toBe('www.example.com');
  });

  it('returns empty for invalid URL', () => {
    expect(getDomain('invalid')).toBe('');
  });
});

describe('getFaviconUrl', () => {
  it('returns Google favicon URL', () => {
    expect(getFaviconUrl('https://github.com/user/repo'))
      .toBe('https://www.google.com/s2/favicons?domain=github.com&sz=32');
  });
});
