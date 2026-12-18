import { fork } from 'node:child_process';
import { once } from 'node:events';
import { resolve } from 'node:path';

import { documentCsp } from '../contentSecurityPolicy';


export async function startFlagServer() {
  const child = fork(resolve('../server/tests/browser-server.ts'), [], {
    execArgv: ['--import', 'tsx'],
    env: {
      ...process.env,
      BROWSER_API_PORT: '0',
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
