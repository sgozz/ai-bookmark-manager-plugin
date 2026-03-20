const TRACKING_PARAMS = new Set([
  'utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content',
  'fbclid', 'gclid', 'gclsrc', 'dclid', 'gbraid', 'wbraid',
  'msclkid', 'twclid', 'li_fat_id',
  'mc_cid', 'mc_eid',
  'ref', 'ref_src', 'ref_url',
  '_ga', '_gl', '_hsenc', '_hsmi',
  'yclid', 'ymclid',
  'spm', 'scm',
]);

export function normalizeUrl(rawUrl: string): string {
  try {
    const url = new URL(rawUrl);
    // Remove tracking params
    for (const param of [...url.searchParams.keys()]) {
      if (TRACKING_PARAMS.has(param)) {
        url.searchParams.delete(param);
      }
    }
    // Remove trailing slash
    url.pathname = url.pathname.replace(/\/+$/, '') || '/';
    // Remove hash
    url.hash = '';
    return url.toString();
  } catch {
    return rawUrl;
  }
}

export function getDomain(url: string): string {
  try {
    return new URL(url).hostname;
  } catch {
    return '';
  }
}

export function getFaviconUrl(url: string): string {
  const domain = getDomain(url);
  return domain ? `https://www.google.com/s2/favicons?domain=${domain}&sz=32` : '';
}
