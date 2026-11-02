import type { App } from 'vue';
import PrimeVue from 'primevue/config';
import { definePreset } from '@primevue/themes';
import Lara from '@primevue/themes/lara';
import Tooltip from 'primevue/tooltip';
import ConfirmationService from 'primevue/confirmationservice';
import ToastService from 'primevue/toastservice';
import { PRIMEVUE_LOCALE_DE } from './primevue-locale-de';

/**
 * Desktop-Preset "Lara Dark Blue".
 *
 * Warum "Lara"? Von den PrimeVue-Presets (Aura, Lara, Nora, Material) wirkt
 * Lara mit seinen ruhigen, wenig gesättigten Flächen und klaren Kanten am
 * ehesten wie eine native Desktop-Anwendung – auf Windows 11 wie auf macOS.
 * Presets sind plattformunabhängig: dasselbe Lara läuft in der
 * Electron-Anwendung (Chromium) unter Windows und Linux sowie im Browser
 * identisch – ein eigenes "Linux-Preset" ist nicht nötig.
 *
 * "Dark Blue" = wir überschreiben nur die Akzentfarbe (primary) mit der
 * eingebauten Blau-Palette. Die neutralen Lara-Flächen ("surface") bleiben,
 * denn sie sind im Dark Mode bereits angenehm dunkel.
 *
 * BRANDING ÄNDERN: primary unten auf eine andere eingebaute Palette zeigen
 * lassen (z. B. '{indigo.500}', '{teal.500}') – oder feste Hex-Werte je Stufe
 * eintragen. Freie CSS-Markenvariablen liegen zusätzlich in styles/theme.css.
 */
const SvwsLaraDarkBlue = definePreset(Lara, {
  semantic: {
    primary: {
      50: '{blue.50}',
      100: '{blue.100}',
      200: '{blue.200}',
      300: '{blue.300}',
      400: '{blue.400}',
      500: '{blue.500}',
      600: '{blue.600}',
      700: '{blue.700}',
      800: '{blue.800}',
      900: '{blue.900}',
      950: '{blue.950}',
    },

    /*
     * Native Kanten: Desktop-Programme haben deutlich kleinere Radien als das
     * runde Web-Lara. Kleinere Radien => Fenster/Felder wirken wie native
     * Controls, nicht wie Web-Cards. (Diese Skala nutzen Panels/Overlays.)
     */
    borderRadius: {
      none: '0',
      xs: '2px',
      sm: '3px',
      md: '4px',
      lg: '5px',
      xl: '7px',
    },

    /*
     * Kompakte, DESKTOP-taugliche Formfelder (Web-Lara ist zu luftig).
     * `paddingY` bestimmt die Höhe von Eingabefeldern UND Buttons (Button
     * erbt `form.field.padding.y`). Der SelectButton (ToggleButton) erbt das
     * NICHT — sein Padding wird deshalb unten unter `components.togglebutton`
     * auf denselben Wert gesetzt, damit alle Controls gleich hoch bleiben.
     */
    formField: {
      borderRadius: '4px',
      paddingX: '0.6rem',
      paddingY: '0.35rem',
    },

    /* Dezenter, präziser Fokusrahmen statt breitem Web-Glow. */
    focusRing: {
      width: '1px',
      style: 'solid',
      offset: '2px',
    },
  },
  components: {
    /*
     * ToggleButton/SelectButton hat ein FESTES Padding (Token liegt unter
     * `root.padding`) und folgt nicht dem Formfeld. Damit der Modus-Umschalter
     * exakt so hoch ist wie die Buttons "Ordner…"/"Alle aufheben", hier
     * dieselbe vertikale Größe (0.35rem) wie das Button-/Formfeld-Padding.
     */
    togglebutton: {
      root: {
        padding: '0.35rem 0.7rem',
      },
    },
  },
});

/** Registriert PrimeVue inkl. Theme und der genutzten Dienste/Direktiven. */
export function installPrimeVue(app: App): void {
  app.use(PrimeVue, {
    theme: {
      preset: SvwsLaraDarkBlue,
      options: {
        /*
         * Klassenbasierter Dark Mode: die Dark-Tokens greifen, sobald '.app-dark'
         * am <html> hängt. Gesetzt wird die Klasse von useTheme() (shared/
         * composables/useTheme.ts) und – blitzfrei vor dem ersten Paint – vom
         * Inline-Skript in index.html.
         *
         * Warum Klasse statt 'system'? So folgt die App per Default dem OS,
         * lässt sich aber über den Umschalt-Button FEST auf hell/dunkel stellen.
         */
        darkModeSelector: '.app-dark',
      },
    },
    locale: PRIMEVUE_LOCALE_DE,
  });
  app.use(ConfirmationService);
  app.use(ToastService);
  app.directive('tooltip', Tooltip);
}
