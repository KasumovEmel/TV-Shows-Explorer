import type { PropsWithChildren } from 'react';


export interface RouterProps extends PropsWithChildren {
  isRestored: boolean;
}

export interface RouteState {
  path: string;
  isSignedIn: boolean;
}
