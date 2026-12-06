import { useState } from 'react';

import { cycleTheme } from '../helpers/cycleTheme';
import { applyTheme, readThemeMode } from '@/lib/theme';


export function useTheme() {
  const [mode, setMode] = useState(readThemeMode);

  function onToggleTheme() {
    const next = cycleTheme(mode);
    applyTheme(next);
    setMode(next);

    return next;
  }

  return { mode, onToggleTheme };
}
