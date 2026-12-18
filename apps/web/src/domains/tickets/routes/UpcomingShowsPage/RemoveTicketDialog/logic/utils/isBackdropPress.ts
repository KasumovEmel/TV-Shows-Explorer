import type { MouseEvent } from 'react';


export function isBackdropPress({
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
