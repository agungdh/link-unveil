import { isAdHost, isShortenerHost } from './shorteners';
import { absolutize, isVisible } from './utils';

const URL_PATTERN = /https?:\/\/[^\s"'<>\\]+/gi;

const REDIRECT_PARAMS = [
  'url',
  'u',
  'target',
  'dest',
  'destination',
  'to',
  'redirect',
  'redirect_url',
  'r',
  'link',
  'out',
  'goto',
  'next',
];

const CONTINUE_PATTERN =
  /^(continue|continue to|skip|skip ad|get link|go to link|lanjut|lanjutkan|lewati|dapatkan link|buka link|klik untuk lanjut|klik di sini|klik disini)/i;

const ASSET_EXTENSIONS = /\.(?:js|mjs|css|png|jpe?g|gif|svg|webp|ico|woff2?|ttf|eot|mp4|webm|mp3)(?:$|[?#])/i;

function decode(raw: string): string {
  return raw
    .replace(/\\\//g, '/')
    .replace(/\\u002f/gi, '/')
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"');
}

function trimUrl(raw: string): string {
  return raw.replace(/[.,;:!?)\]}"']+$/g, '');
}

function isInternal(url: string): boolean {
  try {
    const parsed = new URL(url);
    return isShortenerHost(parsed.hostname) || isAdHost(parsed.hostname);
  } catch {
    return true;
  }
}

function isAsset(url: string): boolean {
  try {
    return ASSET_EXTENSIONS.test(new URL(url).pathname);
  } catch {
    return true;
  }
}

function normalize(raw: string): string | null {
  const url = absolutize(decode(raw).trim());
  if (!url) return null;
  if (!/^https?:/i.test(url)) return null;
  if (isInternal(url) || isAsset(url)) return null;
  return url;
}

function readMetaRefresh(): string | null {
  const meta = document.querySelector('meta[http-equiv="refresh" i]');
  const content = meta?.getAttribute('content');
  if (!content) return null;
  const match = content.match(/url\s*=\s*['"]?([^'"]+)/i);
  return match?.[1] ? normalize(match[1]) : null;
}

function readRedirectParam(): string | null {
  let params: URLSearchParams;
  try {
    params = new URL(location.href).searchParams;
  } catch {
    return null;
  }
  for (const name of REDIRECT_PARAMS) {
    const value = params.get(name);
    if (!value) continue;
    const url = normalize(value);
    if (url) return url;
  }
  return null;
}

function readContinueLink(): string | null {
  const elements = document.querySelectorAll<HTMLElement>(
    'a, button, [role="button"], input[type="button"], input[type="submit"]',
  );

  for (const element of elements) {
    if (!isVisible(element)) continue;
    const label = (element instanceof HTMLInputElement ? element.value : element.textContent ?? '')
      .trim()
      .replace(/\s+/g, ' ');
    if (!CONTINUE_PATTERN.test(label)) continue;

    if (element instanceof HTMLAnchorElement) {
      const url = normalize(element.href);
      if (url) return url;
    }
  }
  return null;
}

function readScriptUrls(): string | null {
  for (const script of Array.from(document.scripts)) {
    const text = script.textContent;
    if (!text || text.length > 2_000_000) continue;

    for (const match of decode(text).matchAll(URL_PATTERN)) {
      const url = normalize(trimUrl(match[0]));
      if (url) return url;
    }
  }
  return null;
}

/**
 * Best-effort extraction of the real destination from the current shortener
 * page. Tried in order of reliability:
 *   1. <meta http-equiv="refresh">
 *   2. ?url= / ?r= / ?goto= redirect parameters
 *   3. "Continue" anchors that point off-site
 *   4. URLs embedded in inline scripts
 */
export function findDestination(): string | null {
  return readMetaRefresh() ?? readRedirectParam() ?? readContinueLink() ?? readScriptUrls();
}

export function clickContinue(): boolean {
  const elements = document.querySelectorAll<HTMLElement>(
    'a, button, [role="button"], input[type="button"], input[type="submit"]',
  );

  for (const element of elements) {
    if (element.hasAttribute('disabled') || element.getAttribute('aria-disabled') === 'true') continue;
    if (!isVisible(element)) continue;

    const label = (element instanceof HTMLInputElement ? element.value : element.textContent ?? '')
      .trim()
      .replace(/\s+/g, ' ');
    if (!CONTINUE_PATTERN.test(label)) continue;

    element.click();
    return true;
  }
  return false;
}
