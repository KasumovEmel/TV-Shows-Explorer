import { createContext } from 'react';

import type { CardLayoutSettings } from './types';


export const CardLayoutContext = createContext<CardLayoutSettings | null>(null);
