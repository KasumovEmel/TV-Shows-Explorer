import { languageStorageKey } from '../constants';
import { writeStoredValue } from '@/lib/storage';
import type { Language } from '../types';


export function rememberLanguage(language: Language) {
  writeStoredValue({ key: languageStorageKey, value: language });
}
