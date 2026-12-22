import type { SessionAccess } from '~/features/session';


export type PurchasePhase = 'idle' | 'confirming' | 'checking';

export interface ConfirmPurchaseOptions extends SessionAccess {
  email: string;
  onExpired: () => void;
  playArrival: (signal: AbortSignal) => Promise<void>;
}

export interface PurchaseAttempt {
  key: string;
  id: string;
}
