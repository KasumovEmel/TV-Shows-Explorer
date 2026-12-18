import type { MouseEventHandler, Ref } from 'react';


export interface TicketProps {
  title: string;
  hall: string;
  startsAt: string;
  dateLabel: string;
  seat: string;
  labels: { hall: string; time: string; seat: string };
  removal?: { label: string; isDisabled: boolean; onClick: MouseEventHandler<HTMLButtonElement> };
  ref?: Ref<HTMLElement>;
}
