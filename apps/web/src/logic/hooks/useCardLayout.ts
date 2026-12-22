import { useFeatureFlags } from '~/lib/featureFlags';


export function useCardLayout() {
  const { isShowCardV2Enabled } = useFeatureFlags();

  return { isPoster: isShowCardV2Enabled === true };
}
