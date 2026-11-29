export function debug(...args: unknown[]): void {
  console.debug('[link-unveil]', ...args);
}

export function absolutize(raw: string, base = location.href): string | null {
  try {
    return new URL(raw, base).href;
  } catch {
    return null;
  }
}

export function isVisible(element: Element): boolean {
  const style = getComputedStyle(element);
  if (style.display === 'none' || style.visibility === 'hidden' || style.opacity === '0') {
    return false;
  }
  const rect = element.getBoundingClientRect();
  return rect.width > 0 && rect.height > 0;
}

export function debounceFrame(callback: () => void): () => void {
  let scheduled = false;
  return () => {
    if (scheduled) return;
    scheduled = true;
    requestAnimationFrame(() => {
      scheduled = false;
      callback();
    });
  };
}
