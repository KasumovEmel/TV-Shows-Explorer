import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import test from 'node:test';


function lint(files) {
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

void test('параметры проверяются и в JS, и в сигнатурах типов', () => {
  const issues = lint({
    'helper.mjs': 'export const choose = (criteria, genre) => genre;',
    'types.ts': 'export interface Handler { run(page: number, jump: boolean): void }',
  });
  assert.equal(issues.length, 2);
  assert.ok(issues.every((code) => code.includes('object-parameters')));
});

void test('составной тип нельзя спрятать в переменной, пропсах или аргументе хука', () => {
  const issues = lint({
    'presenter.ts': "let state: 'empty' | 'loading'; const value = useRef<{ page: number }>(null);",
    'view.tsx': 'export function View(props: { selected: boolean }) {}',
  });
  assert.equal(issues.length, 3);
  assert.ok(issues.every((code) => code.includes('type-files')));
});

void test('именованные параметры, локальные файлы типов и контракт Array.map разрешены', () => {
  assert.deepEqual(
    lint({
      'paging.types.ts': 'export interface Jump { page: number; keyboard: boolean }',
      'view.ts':
        "import type { Jump } from './paging.types'; export const go = ({ page }: Jump) => [page].map((value, index) => value + index);",
    }),
    [],
  );
});

void test('между ветками клиента используются публичные входы, внутри ветки относительные пути', () => {
  assert.deepEqual(
    lint({
      'apps/web/src/routes/SearchPage/index.ts': `
      import { ShowCard } from '~/domains/catalog/components/ShowCard';
      import type { Show } from '~/domains/catalog/types/Show';
      export { Results } from './Results';
    `,
      'apps/web/src/flows/ViewActivity/routes/SelectSubject/index.ts':
        "import { PageControls } from '../../components/PageControls';",
      'apps/server/src/app.ts': "import { catalog } from './catalog';",
    }),
    [],
  );
});

void test('приватные пути запрещены для типов, реэкспортов и отложенных импортов клиента', () => {
  const issues = lint({
    'apps/web/src/routes/AnalyticsPage/index.ts': `
      import type { Details } from '~/features/notifications/types';
      export * from '~/domains/auth/features/session/logic/hooks/useAuth';
      export { PageControls } from '~/flows/ViewActivity/components/PageControls';
      void import('../../components/AppHeader');
      import { usePresenter } from '~/routes/AnalyticsPage/usePresenter';
    `,
  });
  assert.equal(issues.length, 5);
  assert.ok(issues.every((code) => code.includes('web-boundaries')));
});

void test('домен группирует ветки, а примитивы UI остаются независимыми', () => {
  const issues = lint({
    'apps/web/src/domains/catalog/index.ts': 'export {};',
    'apps/web/src/domains/auth/types/Example.ts':
      "import type { Show } from '../../catalog/types/Show';",
    'apps/web/src/domains/auth/lib/storage.ts': 'export const key = "session";',
    'apps/web/src/App/pages/SearchPage/index.ts': 'export {};',
    'apps/web/src/ui-kit/Button/types.ts':
      "import type { Show } from '~/domains/catalog/types/Show';",
  });
  assert.equal(issues.length, 5);
  assert.ok(issues.every((code) => code.includes('web-boundaries')));
});

void test('Task независима от React и Presenter, а библиотека от экранов и фич', () => {
  const issues = lint({
    'apps/web/src/features/sample/logic/tasks/run.ts': `
      import { useEffect } from 'react';
      import { useThing } from '../hooks/useThing';
      import { usePresenter } from '../../usePresenter';
      void import('wouter');
    `,
    'apps/web/src/lib/sample/core/load.ts': "export * from '../adapters/useLoader';",
    'apps/web/src/lib/sample/adapters/useLoader.ts': "import { Page } from '~/routes/Page';",
    'apps/web/src/lib/other/index.ts': "import { useNotify } from '~/features/notifications';",
  });
  assert.equal(issues.length, 7);
  assert.ok(issues.every((code) => code.includes('web-boundaries')));
});
