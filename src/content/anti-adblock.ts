import { debounceFrame, debug } from './utils';

/**
 * Selectors for the usual "please disable your adblocker" overlays.
 * Only used on shortener hosts (see content/index.ts), so the blast radius
 * stays small.
 */
const OVERLAY_SELECTOR = [
  '[id*="adblock" i]',
  '[class*="adblock" i]',
  '[id*="ad-block" i]',
  '[class*="ad-block" i]',
  '[id*="adblocker" i]',
  '[class*="adblocker" i]',
  '[id*="anti-adblock" i]',
  '[class*="anti-adblock" i]',
  '[class*="blocker" i]',
  '[id*="overlay" i]',
  '[class*="overlay" i]',
  '[id*="popup" i]',
  '[class*="popup" i]',
  '[id*="modal" i]',
  '[class*="modal" i]',
  '[id*="interstitial" i]',
  '[class*="interstitial" i]',
].join(',');

const SCROLL_LOCK_CLASSES = [
  'modal-open',
  'no-scroll',
  'noscroll',
  'overflow-hidden',
  'adblock-lock',
  'scroll-lock',
  'locked',
];

function looksLikeBlocker(element: HTMLElement): boolean {
  if (element === document.documentElement || element === document.body) return false;

  const style = getComputedStyle(element);
  const positioned = style.position === 'fixed' || style.position === 'sticky';
  if (!positioned) return false;

  const zIndex = Number.parseInt(style.zIndex, 10);
  if (!Number.isNaN(zIndex) && zIndex < 100) return false;

  const rect = element.getBoundingClientRect();
  return rect.width >= 240 && rect.height >= 120;
}

export function removeBlockingOverlays(): number {
  let removed = 0;
  for (const element of document.querySelectorAll<HTMLElement>(OVERLAY_SELECTOR)) {
    if (!looksLikeBlocker(element)) continue;
    element.remove();
    removed += 1;
  }
  return removed;
}

export function unblockScrolling(): void {
  for (const element of [document.documentElement, document.body]) {
    if (!element) continue;
    element.style.setProperty('overflow', 'auto', 'important');
    for (const className of SCROLL_LOCK_CLASSES) element.classList.remove(className);
  }
}

/**
 * Watches the page for overlays that get injected after load (most shorteners
 * render them a few hundred ms after the first paint).
 *
 * Returns a disposer so settings changes can tear it down.
 */
export function installAntiAdblock(): () => void {
  const scan = debounceFrame(() => {
    const removed = removeBlockingOverlays();
    if (removed > 0) {
      unblockScrolling();
      debug(`removed ${removed} overlay(s)`);
    }
  });

  scan();

  const observer = new MutationObserver(scan);
  const observe = () => {
    observer.observe(document.documentElement, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ['class', 'style'],
    });
  };

  if (document.documentElement) {
    observe();
  } else {
    document.addEventListener('DOMContentLoaded', observe, { once: true });
  }

  const interval = window.setInterval(scan, 1500);

  return () => {
    observer.disconnect();
    window.clearInterval(interval);
  };
}
