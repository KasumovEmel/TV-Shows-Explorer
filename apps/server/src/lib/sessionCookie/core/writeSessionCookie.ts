import { setCookie } from 'hono/cookie';

import { cookieName, getCookieOptions } from './settings';
import type { WriteSessionCookieOptions } from '../types';


export function writeSessionCookie({
  context,
  token,
  isSecure,
  maxAge,
}: WriteSessionCookieOptions) {
  setCookie(context, cookieName, token, { ...getCookieOptions(isSecure), maxAge });
}
