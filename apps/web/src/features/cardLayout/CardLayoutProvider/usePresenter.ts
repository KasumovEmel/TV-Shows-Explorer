import { useState } from 'react';

import { toggleCardLayout } from './logic/tasks/toggleCardLayout';
import { useFeatureFlags } from '~/lib/featureFlags';


export function usePresenter() {
  const flags = useFeatureFlags();
  const isServerPoster = flags.isShowCardV2Enabled === true;
  const [isLocalPoster, setIsLocalPoster] = useState<boolean | null>(null);

  function toggle() {
    setIsLocalPoster((isCurrentPoster) => toggleCardLayout({ isCurrentPoster, isServerPoster }));
  }

  return { isPoster: isLocalPoster ?? isServerPoster, toggle };
}
