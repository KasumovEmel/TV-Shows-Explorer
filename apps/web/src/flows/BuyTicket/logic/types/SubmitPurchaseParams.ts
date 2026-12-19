import type { PurchaseTicketBody } from '~/api/generated/catalog.schemas';


export interface SubmitPurchaseParams {
  purchase: PurchaseTicketBody;
  email: string;
  signal: AbortSignal;
  onChecking: () => void;
}
