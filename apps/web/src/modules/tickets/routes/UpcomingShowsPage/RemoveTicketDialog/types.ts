import type { Ref, SyntheticEvent } from 'react';


export interface RemoveTicketDialogProps {
  ref: Ref<HTMLDialogElement>;
  heading: string;
  showTitle: string;
  dateLabel: string;
  startsAt: string;
  seatLabel: string;
  seat: string;
  cancelLabel: string;
  confirmLabel: string;
  onCancel: (event: SyntheticEvent<HTMLDialogElement>) => void;
  onDismiss: () => void;
  onConfirm: () => void;
}
