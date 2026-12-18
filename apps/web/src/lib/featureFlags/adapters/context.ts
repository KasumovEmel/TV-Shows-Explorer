import { createContext } from 'react';

import type { FeatureFlagSnapshot } from '../types';


export const FeatureFlagsContext = createContext<FeatureFlagSnapshot>({});
