import type { PropsWithChildren } from 'react';

import { CardLayoutContext } from '../context';
import { usePresenter } from './usePresenter';


export function CardLayoutProvider({ children }: PropsWithChildren) {
  const settings = usePresenter();

  return <CardLayoutContext.Provider value={settings}>{children}</CardLayoutContext.Provider>;
}
