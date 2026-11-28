import { getCookie } from 'hono/cookie';
import type { Context } from 'hono';

import { cookieName } from './settings';


export function readSessionCookie(context: Context) {
  return getCookie(context, cookieName) ?? '';
}
