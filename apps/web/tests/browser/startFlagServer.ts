import { fork } from 'node:child_process';
import { randomUUID } from 'node:crypto';
import { once } from 'node:events';
import { resolve } from 'node:path';

import { documentCsp } from '../contentSecurityPolicy';


export async function startFlagServer() {
  const username = 'preview';
  const password = randomUUID();
  const child = fork(resolve('../server/tests/browser-server.ts'), [], {
    execArgv: ['--import', 'tsx'],
    env: {
      ...process.env,
      BROWSER_API_PORT: '0',
      FLAG_ADMIN_USER: username,
      FLAG_ADMIN_PASSWORD: password,
      TEST_DOCUMENT_CSP: documentCsp['Content-Security-Policy'],
    },
  });
  const exited = once(child, 'exit');
  try {
    const [port] = await Promise.race([once(child, 'message'), exited]);
    if (!port || child.exitCode !== null) {
      throw new Error('Test API exited before listening');
    }
    const origin = 'http://127.0.0.1:' + port;

    return {
      origin,
      credentials: { username, password, origin },
      async stop() {
        child.kill();
        await exited;
      },
    };
  } catch (error) {
    child.kill();
    throw error;
  }
}
