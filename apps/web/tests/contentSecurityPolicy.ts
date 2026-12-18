import { readFileSync } from 'node:fs';


const config = readFileSync(new URL('../../../deploy/nginx.conf', import.meta.url), 'utf8');
const policy = config.match(/add_header Content-Security-Policy "([^"]+)"/)?.[1];
if (!policy) {
  throw new Error('Missing document CSP in nginx');
}

export const documentCsp = { 'Content-Security-Policy': policy };
