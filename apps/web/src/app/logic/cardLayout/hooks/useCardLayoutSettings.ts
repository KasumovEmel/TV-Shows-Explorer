import { useState } from 'react';

import { useFeatureFlags } from '@/lib/featureFlags';


export function useCardLayoutSettings() {
  const flags = useFeatureFlags();
  const isServerPoster = flags.isShowCardV2Enabled === true;
  const [isLocalPoster, setLocalPoster] = useState<boolean | null>(null);

  function toggle() {
    setLocalPoster((previous) => {
      const isNextPoster = !(previous ?? isServerPoster);

      return isNextPoster === isServerPoster ? null : isNextPoster;
    });
  }

  return { isPoster: isLocalPoster ?? isServerPoster, toggle };
}
