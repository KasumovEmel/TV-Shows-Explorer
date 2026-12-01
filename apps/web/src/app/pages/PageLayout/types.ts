import type { PropsWithChildren, ReactElement } from 'react';


export interface PageLayoutProps extends PropsWithChildren {
  screen: 'search' | 'login' | 'favorites' | null;
  search: ReactElement;
}
