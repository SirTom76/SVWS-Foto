import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

/**
 * Stellt ein matchMedia bereit, das jsdom nicht mitbringt.
 * @param dark - simulierte OS-Einstellung (prefers-color-scheme: dark)
 */
function stubMatchMedia(dark: boolean): void {
  window.matchMedia = vi.fn().mockReturnValue({
    matches: dark,
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
  }) as unknown as typeof window.matchMedia;
}

/** Lädt das Modul frisch, damit der Singleton-Zustand pro Test zurückgesetzt ist. */
async function loadFresh() {
  vi.resetModules();
  return import('./useTheme');
}

describe('useTheme', () => {
  beforeEach(() => {
    localStorage.clear();
    document.documentElement.className = '';
    stubMatchMedia(false);
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('folgt per Default dem OS (system) – hell, wenn OS hell', async () => {
    const { useTheme } = await loadFresh();
    const { mode, isDark } = useTheme();
    expect(mode.value).toBe('system');
    expect(isDark.value).toBe(false);
    expect(document.documentElement.classList.contains('app-dark')).toBe(false);
  });

  it('erkennt dunkles OS im system-Modus', async () => {
    stubMatchMedia(true);
    const { useTheme } = await loadFresh();
    const { isDark } = useTheme();
    expect(isDark.value).toBe(true);
    expect(document.documentElement.classList.contains('app-dark')).toBe(true);
  });

  it('toggle setzt feste Dunkel-Wahl, ergänzt die Klasse und persistiert', async () => {
    const { useTheme } = await loadFresh();
    const { mode, isDark, toggle } = useTheme();
    toggle();
    expect(mode.value).toBe('dark');
    expect(isDark.value).toBe(true);
    expect(document.documentElement.classList.contains('app-dark')).toBe(true);
    expect(localStorage.getItem('svws-theme')).toBe('dark');
  });

  it('setMode("light") entfernt die Klasse wieder', async () => {
    const { useTheme } = await loadFresh();
    const { setMode } = useTheme();
    setMode('dark');
    setMode('light');
    expect(document.documentElement.classList.contains('app-dark')).toBe(false);
    expect(localStorage.getItem('svws-theme')).toBe('light');
  });

  it('stellt die gespeicherte Wahl beim Start wieder her', async () => {
    localStorage.setItem('svws-theme', 'dark');
    const { useTheme } = await loadFresh();
    const { mode } = useTheme();
    expect(mode.value).toBe('dark');
    expect(document.documentElement.classList.contains('app-dark')).toBe(true);
  });
});
