import type { Context } from 'hono';


export interface SessionCookieOptions {
  context: Context;
  isSecure: boolean;
}

export interface WriteSessionCookieOptions extends SessionCookieOptions {
  token: string;
  maxAge: number;
}
