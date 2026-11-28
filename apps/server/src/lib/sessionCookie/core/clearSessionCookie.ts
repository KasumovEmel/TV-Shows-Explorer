import { deleteCookie } from 'hono/cookie';

import { cookieName, getCookieOptions } from './settings';
import type { SessionCookieOptions } from '../types';


export function clearSessionCookie({ context, isSecure }: SessionCookieOptions) {
  deleteCookie(context, cookieName, getCookieOptions(isSecure));
}
