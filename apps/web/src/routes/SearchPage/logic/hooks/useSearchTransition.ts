import { useLayoutEffect, useRef } from 'react';

import { isReducedMotionPreferred } from '~/lib/motion';
import type { SearchTransitionParams } from '../types/SearchTransition';


const duration = 560;

export function useSearchTransition({ isDocked, finishEntrance }: SearchTransitionParams) {
  const introRef = useRef<HTMLElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const resultsRef = useRef<HTMLDivElement>(null);
  const motion = useRef<Animation | null>(null);

  useLayoutEffect(() => {
    const intro = introRef.current;
    const form = inputRef.current?.form;
    const results = resultsRef.current;
    if (!intro || !form || !results || intro.hasAttribute('data-docked') === isDocked) {
      return;
    }

    // Sample the visible field first so clearing mid-flight reverses from its current position.
    const from = form.getBoundingClientRect();
    motion.current?.cancel();
    intro.toggleAttribute('data-docked', isDocked);
    if (isReducedMotionPreferred() || !form.animate) {
      if (isDocked) {
        finishEntrance();
      }

      return;
    }

    const to = form.getBoundingClientRect();
    const movement = form.animate(
      [
        {
          transform: `translate(${from.x - to.x}px, ${from.y - to.y}px)`,
          width: `${from.width}px`,
        },
        { transform: 'translate(0, 0)', width: '100%' },
      ],
      { duration, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' },
    );
    motion.current = movement;
    if (!isDocked) {
      return;
    }
    const fade = results.animate([{ opacity: 0 }, { opacity: 1 }], {
      duration,
      easing: 'ease-in-out',
    });
    movement.onfinish = finishEntrance;

    return () => {
      movement.onfinish = null;
      fade.cancel();
    };
  }, [isDocked, finishEntrance]);

  useLayoutEffect(() => () => motion.current?.cancel(), []);

  return { introRef, inputRef, resultsRef };
}
