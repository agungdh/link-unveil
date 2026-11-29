export interface Settings {
  /** Master switch for the extension. */
  enabled: boolean;
  /** Remove full-screen anti-adblock overlays and restore scrolling. */
  hideOverlays: boolean;
  /** Automatically click "Continue"/"Skip" buttons on shortener pages. */
  autoContinue: boolean;
  /** Navigate to the detected destination automatically. */
  autoRedirect: boolean;
}

export const DEFAULT_SETTINGS: Settings = {
  enabled: true,
  hideOverlays: true,
  autoContinue: true,
  autoRedirect: false,
};

const STORAGE_KEY = 'settings';

export async function getSettings(): Promise<Settings> {
  const stored = await browser.storage.local.get(STORAGE_KEY);
  const value = stored[STORAGE_KEY] as Partial<Settings> | undefined;
  return { ...DEFAULT_SETTINGS, ...value };
}

export async function setSettings(patch: Partial<Settings>): Promise<Settings> {
  const next = { ...(await getSettings()), ...patch };
  await browser.storage.local.set({ [STORAGE_KEY]: next });
  return next;
}

export function onSettingsChanged(callback: (settings: Settings) => void): void {
  browser.storage.onChanged.addListener((changes, area) => {
    if (area !== 'local') return;
    const change = changes[STORAGE_KEY];
    if (!change) return;
    callback({ ...DEFAULT_SETTINGS, ...(change.newValue as Partial<Settings> | undefined) });
  });
}
