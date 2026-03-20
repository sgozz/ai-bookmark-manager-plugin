import { describe, it, expect } from 'vitest';
import { isTransientPage, isExcludedDomain } from '@/lib/engine/transient-filter';

describe('isTransientPage', () => {
  it('filters chrome:// pages', () => {
    expect(isTransientPage('chrome://extensions')).toBe(true);
  });

  it('filters chrome-extension:// pages', () => {
    expect(isTransientPage('chrome-extension://abc/popup.html')).toBe(true);
  });

  it('filters about: pages', () => {
    expect(isTransientPage('about:blank')).toBe(true);
  });

  it('filters localhost', () => {
    expect(isTransientPage('http://localhost:3000/app')).toBe(true);
  });

  it('filters 127.0.0.1', () => {
    expect(isTransientPage('http://127.0.0.1:8080')).toBe(true);
  });

  it('filters login pages', () => {
    expect(isTransientPage('https://example.com/login')).toBe(true);
  });

  it('filters search results', () => {
    expect(isTransientPage('https://www.google.com/search?q=test')).toBe(true);
  });

  it('filters checkout pages', () => {
    expect(isTransientPage('https://shop.example.com/checkout')).toBe(true);
  });

  it('passes normal pages', () => {
    expect(isTransientPage('https://blog.example.com/article-title')).toBe(false);
  });

  it('passes github repos', () => {
    expect(isTransientPage('https://github.com/user/repo')).toBe(false);
  });
});

describe('isExcludedDomain', () => {
  it('matches excluded domains', () => {
    expect(isExcludedDomain('https://mail.google.com/inbox', ['mail.google.com'])).toBe(true);
  });

  it('does not match non-excluded domains', () => {
    expect(isExcludedDomain('https://github.com/repo', ['mail.google.com'])).toBe(false);
  });
});
