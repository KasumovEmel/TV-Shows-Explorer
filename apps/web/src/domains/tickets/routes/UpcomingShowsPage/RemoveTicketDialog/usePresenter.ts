import { useRef } from 'react';
import type { MouseEvent, PointerEvent } from 'react';

import { isBackdropPress } from './logic/utils/isBackdropPress';
import type { RemoveTicketDialogProps } from './types';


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
