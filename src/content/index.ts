import { type Settings, getSettings, onSettingsChanged } from '../lib/settings';
import { installAntiAdblock, unblockScrolling } from './anti-adblock';
import { clickContinue, findDestination } from './bypass';
import { isShortenerHost } from './shorteners';
import { debug } from './utils';

const isTopFrame = window.top === window;
const isShortener = isTopFrame && isShortenerHost(location.hostname);

let destination: string | null = null;
let disposers: Array<() => void> = [];
let timers: number[] = [];

function clearRuntime(): void {
  for (const dispose of disposers) {
    try {
      dispose();
    } catch {
      // Ignore teardown errors from third-party code.
    }
  }
  disposers = [];
  for (const timer of timers) window.clearTimeout(timer);
  timers = [];
}

function scheduleAutoContinue(): void {
  let attempts = 0;
  const tick = () => {
    if (attempts >= 12) return;
    attempts += 1;

    const found = findDestination();
    if (found) destination = found;

    if (clickContinue()) {
      debug('auto-clicked a continue button');
      return;
    }
    timers.push(window.setTimeout(tick, 1500));
  };
  timers.push(window.setTimeout(tick, 1200));
}

function scheduleAutoRedirect(): void {
  timers.push(
    window.setTimeout(() => {
      const target = findDestination();
      if (!target) return;
      destination = target;
      debug('auto-redirecting', target);
      location.assign(target);
    }, 2500),
  );
}

function applySettings(settings: Settings): void {
  clearRuntime();
  if (!settings.enabled || !isShortener) return;

  debug('activating on', location.hostname);

  if (settings.hideOverlays) {
    disposers.push(installAntiAdblock());
  } else {
    unblockScrolling();
  }

  if (settings.autoContinue) scheduleAutoContinue();
  if (settings.autoRedirect) scheduleAutoRedirect();
}

browser.runtime.onMessage.addListener((message: unknown) => {
  const type = (message as { type?: string } | null)?.type;
  if (!type) return undefined;

  if (type === 'get-state') {
    return Promise.resolve({ isShortener, destination: findDestination() });
  }

  if (type === 'unveil') {
    unblockScrolling();
    const found = findDestination();
    if (found) destination = found;
    const clicked = clickContinue();
    return Promise.resolve({ destination, clicked });
  }

  return undefined;
});

async function init(): Promise<void> {
  if (!isTopFrame) return;
  applySettings(await getSettings());
  onSettingsChanged(applySettings);
}

void init();
