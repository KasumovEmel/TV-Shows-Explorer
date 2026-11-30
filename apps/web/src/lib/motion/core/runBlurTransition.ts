import { isReducedMotionPreferred } from './isReducedMotionPreferred';
import type { ViewUpdate } from '../types';


export function runBlurTransition(update: ViewUpdate) {
  if (
    document.startViewTransition &&
    CSS.supports('selector(:active-view-transition-type(blur))') &&
    !isReducedMotionPreferred()
  ) {
    return document.startViewTransition({ types: ['blur'], update }).updateCallbackDone;
  }

  return update();
}
