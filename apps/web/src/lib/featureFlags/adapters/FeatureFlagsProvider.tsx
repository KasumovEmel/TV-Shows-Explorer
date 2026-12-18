import { useEffect, useState } from 'react';
import type { PropsWithChildren } from 'react';

import { subscribeToFeatureFlags } from '../core/subscribeToFeatureFlags';
import { FeatureFlagsContext } from './context';
import type { FeatureFlagSnapshot } from '../types';


export function FeatureFlagsProvider({ children }: PropsWithChildren) {
  const [flags, setFlags] = useState<FeatureFlagSnapshot>({});

  useEffect(() => subscribeToFeatureFlags(setFlags), []);

  return <FeatureFlagsContext.Provider value={flags}>{children}</FeatureFlagsContext.Provider>;
}
