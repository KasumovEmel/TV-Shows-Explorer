import { setDocumentTheme } from '../core/setDocumentTheme';
import { runBlurTransition } from '@/lib/motion';
import { writeStoredValue } from '@/lib/storage';
import type { ThemeMode } from '../types';


export function applyTheme(mode: ThemeMode) {
  writeStoredValue({ key: 'tv-shows-explorer.theme', value: mode });

  void runBlurTransition(() => setDocumentTheme(mode));
}
