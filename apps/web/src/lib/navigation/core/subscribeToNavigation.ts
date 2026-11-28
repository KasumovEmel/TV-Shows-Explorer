import type { OnLocationChange } from '../types';


export function subscribeToNavigation(update: OnLocationChange) {
  window.addEventListener('popstate', update);

  return () => window.removeEventListener('popstate', update);
}
