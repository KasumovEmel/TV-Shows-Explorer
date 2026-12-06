import { useEffect } from 'react';

import type { PageScrollParams } from '../types/PageScroll';


export function usePageScroll({ list, jumpY, opened, pages, open }: PageScrollParams) {
  useEffect(() => {
    if (opened >= pages) {
      return;
    }
    let previous = window.scrollY;
    let touchY = 0;

    // Each boundary belongs to one rendered group. Repeated events before a render are idempotent.
    function atEnd() {
      const groups = list.current;

      return (
        !!groups?.getClientRects().length &&
        groups.getBoundingClientRect().bottom <= window.innerHeight + 2
      );
    }

    function advance() {
      if (atEnd()) {
        open(opened + 1);
      }
    }

    function scroll() {
      const y = window.scrollY;
      if (jumpY.current === y) {
        previous = y;

        return;
      }
      if (y > previous) {
        advance();
      }
      previous = y;
    }

    function wheel(e: WheelEvent) {
      if (!e.ctrlKey && e.deltaY > 0) {
        advance();
      }
    }

    function start(e: TouchEvent) {
      touchY = e.touches[0].clientY;
    }

    function move(e: TouchEvent) {
      const y = e.touches[0].clientY;
      if (y < touchY) {
        advance();
      }
      touchY = y;
    }

    function key(e: KeyboardEvent) {
      if (
        e.defaultPrevented ||
        e.altKey ||
        e.metaKey ||
        e.ctrlKey ||
        e.shiftKey ||
        (e.target instanceof HTMLElement &&
          e.target.closest('input,select,textarea,button,[contenteditable]'))
      ) {
        return;
      }
      if (['ArrowDown', 'PageDown', 'End', ' '].includes(e.key)) {
        advance();
      }
    }

    window.addEventListener('scroll', scroll, { passive: true });
    window.addEventListener('wheel', wheel, { passive: true });
    window.addEventListener('touchstart', start, { passive: true });
    window.addEventListener('touchmove', move, { passive: true });
    window.addEventListener('keydown', key);

    return () => {
      window.removeEventListener('scroll', scroll);
      window.removeEventListener('wheel', wheel);
      window.removeEventListener('touchstart', start);
      window.removeEventListener('touchmove', move);
      window.removeEventListener('keydown', key);
    };
  }, [list, jumpY, opened, pages, open]);
}
