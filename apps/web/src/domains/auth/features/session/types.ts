export interface AccountControls {
  email?: string | null;
  logout: () => void;
  isPending: boolean;
}

export interface SessionAccess {
  signal: AbortSignal;
  onSessionError: (error: unknown) => void;
}

export interface UserSession {
  email: string;
  signal: AbortSignal;
}

export interface SessionIdentity {
  email: string | null;
  analyticsScope: string | null | false;
}

export type SubmitEmail = (email: string) => void;
