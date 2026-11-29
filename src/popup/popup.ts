import { type Settings, getSettings, setSettings } from '../lib/settings';

interface State {
  isShortener: boolean;
  destination: string | null;
}

const inputIds = ['enabled', 'hideOverlays', 'autoContinue', 'autoRedirect'] as const;
type SettingKey = (typeof inputIds)[number];

const inputs = {} as Record<SettingKey, HTMLInputElement>;
const statusEl = document.getElementById('status') as HTMLSpanElement;
const destinationEl = document.getElementById('destination') as HTMLParagraphElement;
const unveilBtn = document.getElementById('unveil') as HTMLButtonElement;
const openBtn = document.getElementById('open') as HTMLButtonElement;

let tabId: number | undefined;
let destination: string | null = null;

for (const id of inputIds) {
  const input = document.getElementById(id) as HTMLInputElement;
  inputs[id] = input;
  input.addEventListener('change', () => void save());
}

async function save(): Promise<void> {
  const patch: Partial<Settings> = {};
  for (const id of inputIds) patch[id] = inputs[id].checked;
  await setSettings(patch);
}

async function send(message: unknown): Promise<State | null> {
  if (tabId === undefined) return null;
  try {
    return (await browser.tabs.sendMessage(tabId, message)) as State | null;
  } catch {
    return null;
  }
}

function setDestination(url: string | null): void {
  destination = url;
  destinationEl.textContent = url ?? '—';
  openBtn.disabled = !url;
}

function render(state: State | null): void {
  if (!state) {
    statusEl.textContent = 'Not available';
    statusEl.dataset.state = 'idle';
    unveilBtn.disabled = true;
    return;
  }

  statusEl.textContent = state.isShortener ? 'Shortener detected' : 'Ready';
  statusEl.dataset.state = state.isShortener ? 'active' : 'idle';
  unveilBtn.disabled = !state.isShortener;
  setDestination(state.destination);
}

unveilBtn.addEventListener('click', async () => {
  unveilBtn.disabled = true;
  const result = (await send({ type: 'unveil' })) as { destination: string | null } | null;
  if (result?.destination) setDestination(result.destination);
  unveilBtn.disabled = false;
});

openBtn.addEventListener('click', () => {
  if (!destination) return;
  void browser.tabs.create({ url: destination });
});

async function init(): Promise<void> {
  const settings = await getSettings();
  for (const id of inputIds) inputs[id].checked = settings[id];

  const [tab] = await browser.tabs.query({ active: true, currentWindow: true });
  tabId = tab?.id;

  render(await send({ type: 'get-state' }));
}

void init();
