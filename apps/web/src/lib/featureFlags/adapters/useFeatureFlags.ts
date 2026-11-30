import { useEffect, useState } from 'react';

import { subscribeToFeatureFlags } from '../core/subscribeToFeatureFlags';
import type { FeatureFlagSnapshot } from '../types';


export function useFeatureFlags() {
  const [flags, setFlags] = useState<FeatureFlagSnapshot>({});

  useEffect(() => subscribeToFeatureFlags(setFlags), []);

  return flags;
}
