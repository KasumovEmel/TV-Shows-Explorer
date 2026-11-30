import type { RouteState } from '../../types';


export function getScreen({ path, isSignedIn }: RouteState) {
  if (path === '/favorites') {
    return isSignedIn ? 'favorites' : null;
  }

  return path === '/login' ? 'login' : 'search';
}
