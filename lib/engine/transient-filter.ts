import { getDomain } from '../utils/url';

const TRANSIENT_PATTERNS = [
  /^chrome(-extension)?:\/\//,
  /^moz-extension:\/\//,
  /^about:/,
  /^file:\/\//,
  /^data:/,
  /^blob:/,
  /localhost/,
  /127\.0\.0\.1/,
  /192\.168\./,
  /10\.\d+\.\d+\.\d+/,
];

const TRANSIENT_DOMAINS = new Set([
  'accounts.google.com',
  'login.',
  'auth.',
  'signin.',
  'signup.',
  'checkout.',
  'cart.',
  'pay.',
  'payment.',
]);

const TRANSIENT_PATHS = [
  '/login',
  '/signin',
  '/signup',
  '/register',
  '/checkout',
  '/cart',
  '/auth',
  '/oauth',
  '/callback',
  '/search',
  '/results',
  '/404',
  '/500',
  '/error',
];

export function isTransientPage(url: string): boolean {
  // Pattern match
  if (TRANSIENT_PATTERNS.some(p => p.test(url))) return true;

  try {
    const parsed = new URL(url);
    const domain = parsed.hostname;

    // Domain match
    for (const d of TRANSIENT_DOMAINS) {
      if (domain.includes(d)) return true;
    }

    // Path match
    const path = parsed.pathname.toLowerCase();
    if (TRANSIENT_PATHS.some(p => path.startsWith(p))) return true;

    // Search engine results
    if (
      (domain.includes('google.') && path.startsWith('/search')) ||
      (domain.includes('bing.com') && path.startsWith('/search')) ||
      (domain.includes('duckduckgo.com') && parsed.searchParams.has('q'))
    ) {
      return true;
    }
  } catch {
    return true;
  }

  return false;
}

export function isExcludedDomain(url: string, excludedDomains: string[]): boolean {
  const domain = getDomain(url);
  return excludedDomains.some(d => domain.includes(d));
}
