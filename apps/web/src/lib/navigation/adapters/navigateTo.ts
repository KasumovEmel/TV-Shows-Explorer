import { getPathname } from '../core/getPathname';
import { isReducedMotionPreferred } from '@/lib/motion';
import type { Navigation } from '../types';


export function navigateTo({ path, replace = false, onNavigate }: Navigation) {
  function changePage() {
    onNavigate?.();
    if (getPathname() !== path) {
      if (replace) {
        history.replaceState(null, '', path);
      } else {
        history.pushState(null, '', path);
      }
      window.dispatchEvent(new PopStateEvent('popstate'));
    }
    window.scrollTo(0, 0);
  }

  if (document.startViewTransition && !isReducedMotionPreferred()) {
    document.startViewTransition(changePage);
  } else {
    changePage();
  }
}
