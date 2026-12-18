import { spawn } from 'node:child_process';
import { randomBytes } from 'node:crypto';


const env = { ...process.env };
delete env.SEASON_ONE_DEV_FLAG_TOKEN;
if (!env.FLAG_ADMIN_USER && !env.FLAG_ADMIN_PASSWORD) {
  const token = randomBytes(32).toString('base64url');
  env.FLAG_ADMIN_USER = 'local-dev';
  env.FLAG_ADMIN_PASSWORD = token;
  env.SEASON_ONE_DEV_FLAG_TOKEN = token;
}

const dev = spawn('pnpm', ['--parallel', '--filter', './apps/*', 'run', 'dev'], {
  env,
  shell: process.platform === 'win32',
  stdio: 'inherit',
});

for (const signal of ['SIGINT', 'SIGTERM']) {
  process.once(signal, () => dev.kill(signal));
}
dev.on('error', () => {
  console.error('Could not launch pnpm dev.');
  process.exitCode = 1;
});
// oxlint-disable-next-line project/object-parameters -- Node passes the exit code and signal separately.
dev.on('exit', (code, signal) => {
  process.exitCode = code ?? (signal === 'SIGINT' ? 130 : 1);
});
