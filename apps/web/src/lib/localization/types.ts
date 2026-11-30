import type { languageNames } from './constants';


export type Language = keyof typeof languageNames;

export interface SetLanguageOptions {
  language: Language;
  transition?: (update: () => Promise<void>) => void | Promise<void>;
}

export interface LanguagePreferences {
  stored: string | null;
  languages: readonly string[];
}
