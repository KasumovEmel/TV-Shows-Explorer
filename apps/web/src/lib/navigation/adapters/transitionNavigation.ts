import { flushSync } from 'react-dom';

import type { AroundNavHandler } from 'wouter';

import { isReducedMotionPreferred } from '@/lib/motion';
import type { PageNavigationOptions } from '../types';


// oxlint-disable-next-line project/object-parameters -- Wouter передаёт аргументы aroundNav позиционно.
export const transitionNavigation: AroundNavHandler = (
  navigate,
  path,
  options?: PageNavigationOptions,
) => {
  function changePage() {
    if (options?.beforeNavigate?.() === false) {
      return;
    }
    if (location.pathname + location.search + location.hash !== path) {
      navigate(path, options);
    }
    window.scrollTo(0, 0);
  }

  if (
    options?.transition !== false &&
    document.startViewTransition &&
    !isReducedMotionPreferred()
  ) {
    document.startViewTransition(() => flushSync(changePage));
  } else {
    changePage();
  }
};
