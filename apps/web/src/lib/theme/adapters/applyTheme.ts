import { setDocumentTheme } from '../core/setDocumentTheme';
import { writeStoredValue } from '@/lib/storage';
import type { ThemeMode } from '../types';


export function applyTheme(mode: ThemeMode) {
  setDocumentTheme(mode);
  writeStoredValue({ key: 'tv-shows-explorer.theme', value: mode });
}
