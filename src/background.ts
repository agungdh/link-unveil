import { DEFAULT_SETTINGS } from './lib/settings';

browser.runtime.onInstalled.addListener(async () => {
  const stored = await browser.storage.local.get('settings');
  if (!stored.settings) {
    await browser.storage.local.set({ settings: DEFAULT_SETTINGS });
  }
});

browser.runtime.onMessage.addListener((message: unknown) => {
  const payload = message as { type?: string; url?: string } | null;
  if (payload?.type === 'resolve-url' && typeof payload.url === 'string') {
    return resolveUrl(payload.url);
  }
  return undefined;
});

/**
 * Follows redirects for a URL and returns the final address. Used by the popup
 * to verify a destination before opening it.
 */
async function resolveUrl(url: string): Promise<{ url: string; ok: boolean }> {
  const options: RequestInit = {
    method: 'HEAD',
    redirect: 'follow',
    credentials: 'omit',
    cache: 'no-store',
  };

  try {
    let response = await fetch(url, options);
    if (!response.ok) {
      response = await fetch(url, { ...options, method: 'GET' });
    }
    return { url: response.url || url, ok: response.ok };
  } catch {
    return { url, ok: false };
  }
}
