import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';


export function lint(files) {
  const dir = mkdtempSync(join(tmpdir(), 'season-one-conventions-'));
  try {
    for (const [name, source] of Object.entries(files)) {
      const file = join(dir, name);
      mkdirSync(dirname(file), { recursive: true });
      writeFileSync(file, source);
    }
    const result = spawnSync(
      resolve('node_modules/.bin/oxlint'),
      ['-c', resolve('.oxlint-conventions.json'), '--format', 'json', ...Object.keys(files)],
      { cwd: dir, encoding: 'utf8' },
    );
    assert.ok(result.status === 0 || result.status === 1, result.stderr);

    return JSON.parse(result.stdout).diagnostics.map((issue) => issue.code);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}
