import { computed, ref, type ComputedRef, type Ref } from 'vue';

/** Vom Nutzer wählbarer Theme-Modus. 'system' folgt dem Betriebssystem. */
export type ThemeMode = 'system' | 'light' | 'dark';

/** Rückgabe von {@link useTheme}. */
export interface ThemeController {
  /** Aktueller Modus (reaktiv). */
  readonly mode: Ref<ThemeMode>;
  /** True, wenn effektiv dunkel dargestellt wird (Modus + OS aufgelöst). */
  readonly isDark: ComputedRef<boolean>;
  /** Modus explizit setzen (persistiert + auf das DOM angewandt). */
  setMode: (next: ThemeMode) => void;
  /** Schaltet zwischen hell und dunkel um (macht aus 'system' eine feste Wahl). */
  toggle: () => void;
}

/**
 * Schlüssel im localStorage. Der frühe Inline-Anwender in index.html liest
 * denselben Schlüssel, damit das Theme schon vor dem ersten Paint sitzt
 * (kein Blitz) – deshalb hier bewusst localStorage und nicht der (asynchrone)
 * Einstellungsspeicher.
 */
const STORAGE_KEY = 'svws-theme';

/** Klasse am <html>, auf die der PrimeVue-darkModeSelector reagiert. */
const DARK_CLASS = 'app-dark';

// Modul-Singleton: alle Komponenten teilen sich denselben Theme-Zustand.
const mode = ref<ThemeMode>(readStoredMode());
let mediaQuery: MediaQueryList | null = null;
let initialized = false;

/** Liest den gespeicherten Modus; unbekannte Werte fallen auf 'system' zurück. */
function readStoredMode(): ThemeMode {
  try {
    const value = localStorage.getItem(STORAGE_KEY);
    if (value === 'light' || value === 'dark' || value === 'system') return value;
  } catch {
    /* localStorage kann in seltenen Umgebungen fehlen – dann System-Default. */
  }
  return 'system';
}

/** Fragt die OS-Einstellung ab (Grundlage für den 'system'-Modus). */
function prefersDark(): boolean {
  return typeof window !== 'undefined' && window.matchMedia('(prefers-color-scheme: dark)').matches;
}

/** Löst einen Modus zur effektiven Dunkel-Entscheidung auf. */
function resolveDark(current: ThemeMode): boolean {
  return current === 'dark' || (current === 'system' && prefersDark());
}

/** Setzt/entfernt die .app-dark-Klasse am <html> – PrimeVue folgt automatisch. */
function applyToDom(current: ThemeMode): void {
  if (typeof document === 'undefined') return;
  document.documentElement.classList.toggle(DARK_CLASS, resolveDark(current));
}

/** Einmalige Initialisierung: DOM anwenden und OS-Wechsel überwachen. */
function initOnce(): void {
  if (initialized || typeof window === 'undefined') return;
  initialized = true;

  applyToDom(mode.value);

  // Wenn der Nutzer 'system' wählt, sollen OS-Wechsel live durchschlagen.
  mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
  mediaQuery.addEventListener('change', () => {
    if (mode.value === 'system') applyToDom('system');
  });
}

/**
 * Steuert das Hell/Dunkel-Theme der App.
 *
 * Standard ist 'system' (folgt dem Betriebssystem); über {@link ThemeController.toggle}
 * oder {@link ThemeController.setMode} kann der Nutzer fest umschalten. Die Wahl
 * wird gespeichert und beim nächsten Start vom Inline-Skript in index.html
 * blitzfrei wiederhergestellt.
 */
export function useTheme(): ThemeController {
  initOnce();

  const isDark = computed(() => resolveDark(mode.value));

  function setMode(next: ThemeMode): void {
    mode.value = next;
    applyToDom(next);
    try {
      localStorage.setItem(STORAGE_KEY, next);
    } catch {
      /* Persistenz ist optional – die UI funktioniert auch ohne. */
    }
  }

  function toggle(): void {
    setMode(isDark.value ? 'light' : 'dark');
  }

  return { mode, isDark, setMode, toggle };
}
