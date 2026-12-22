import { useRef } from 'react';
import type { MouseEvent, PointerEvent } from 'react';

import type { RemoveTicketDialogProps } from './types';


function isBackdropPress({
  target,
  currentTarget,
  clientX,
  clientY,
}: MouseEvent<HTMLDialogElement>) {
  if (target !== currentTarget) {
    return false;
  }

  const { left, right, top, bottom } = currentTarget.getBoundingClientRect();

  return clientX < left || clientX >= right || clientY < top || clientY >= bottom;
}

export function usePresenter(onDismiss: RemoveTicketDialogProps['onDismiss']) {
  const isBackdropPointerDown = useRef(false);

  function onPointerDown(event: PointerEvent<HTMLDialogElement>) {
    isBackdropPointerDown.current = event.isPrimary && event.button === 0 && isBackdropPress(event);
  }

  function onClick(event: MouseEvent<HTMLDialogElement>) {
    const isBackdropClick = isBackdropPointerDown.current && isBackdropPress(event);
    isBackdropPointerDown.current = false;
    if (isBackdropClick) {
      onDismiss();
    }
  }

  return { onPointerDown, onClick };
}
