import { randomBytes } from 'node:crypto';


export function createSessionToken() {
  return randomBytes(32).toString('base64url');
}
