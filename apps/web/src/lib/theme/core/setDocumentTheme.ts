import type { ThemeMode } from '../types';


const darkToolbarMedia = { system: '(prefers-color-scheme: dark)', dark: 'all', light: 'not all' };

export function setDocumentTheme(mode: ThemeMode) {
  document.documentElement.dataset.theme = mode;
  document
    .querySelector('meta[name="theme-color"][media]')
    ?.setAttribute('media', darkToolbarMedia[mode]);
}
