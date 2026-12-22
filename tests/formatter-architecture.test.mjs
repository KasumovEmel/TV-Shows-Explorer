import assert from 'node:assert/strict';
import test from 'node:test';

import { lint } from './lint-fixture.mjs';


void test('Task, библиотека и UI Kit не импортируют хуки приложения', () => {
  const issues = lint({
    'apps/web/src/logic/tasks/run.ts': "import { useLayout } from '~/logic/hooks/useLayout';",
    'apps/web/src/routes/Home/logic/tasks/get.ts': "void import('~/logic/hooks/useLayout');",
    'apps/web/src/lib/core/core/get.ts': "import { useLayout } from '~/logic/hooks/useLayout';",
    'apps/web/src/ui-kit/Button.tsx': "import { useLayout } from '~/logic/hooks/useLayout';",
    'apps/web/src/routes/Home/usePresenter.ts':
      "import { useLayout } from '~/logic/hooks/useLayout';",
  });
  assert.equal(issues.length, 4);
  assert.ok(issues.every((code) => code.includes('web-boundaries')));
});

void test('именованные экспорты View и типов разрешены, Presenter остаётся приватным', () => {
  const issues = lint({
    'apps/web/src/components/A/index.ts': "export { usePresenter as useA } from './usePresenter';",
    'apps/web/src/components/B/index.ts':
      "import { usePresenter as b } from './usePresenter'; export { b };",
    'apps/web/src/components/C/index.ts': "export * from './C';",
    'apps/web/src/components/D/index.ts':
      "export { D } from './D'; export type { DProps } from './types';",
  });
  assert.equal(issues.length, 3);
  assert.ok(issues.every((code) => code.includes('public-entries')));
});

void test('Presenter не отдаёт React-сеттер, входные props и их копии', () => {
  const issues = lint({
    'apps/web/src/components/A/usePresenter.ts': `
      export function usePresenter(props) {
        const { label } = props;
        const [value, setValue] = useState('');
        return { ...props, label, title: props.title, control: { select: setValue } };
      }
    `,
    'apps/web/src/components/C/usePresenter.ts':
      'export const usePresenter = props => ({ title: props.title });',
    'apps/web/src/components/B/usePresenter.ts': `
      export function usePresenter({ title: text }) { return { text }; }
    `,
  });
  assert.equal(issues.length, 6);
  assert.ok(issues.every((code) => code.includes('view-contracts')));
});

void test('Presenter может вернуть вычисленное значение и действие', () => {
  assert.deepEqual(
    lint({
      'apps/web/src/components/D/usePresenter.ts': `
      export function usePresenter({ label }) {
        const [value, setValue] = useState('');
        return { title: label.trim(), value, clear: () => setValue('') };
      }
    `,
    }),
    [],
  );
});

void test('Task с решением разрешена, прямая передача аргументов в API запрещена', () => {
  const issues = lint({
    'apps/web/src/routes/Home/logic/tasks/load.ts': `
      import { searchShows as search } from '~/api/generated/catalog';
      export function load({ criteria, signal }) { return search(criteria, { signal }); }
    `,
    'apps/web/src/routes/Home/logic/tasks/list.ts': `
      import * as api from '~/api/generated/catalog';
      export const list = (signal) => api.listFavorites({ signal });
    `,
    'apps/web/src/routes/Home/logic/tasks/check.ts': `
      import { searchShows } from '~/api/generated/catalog';
      const request = (criteria) => searchShows(criteria);
      export function check(criteria) {
        if (!criteria.q) throw new Error('Empty query');
        return request(criteria);
      }
    `,
    'apps/web/src/routes/Home/logic/hooks/useSearch.ts': `
      import { searchShows } from '~/api/generated/catalog';
      const load = (criteria) => searchShows(criteria);
    `,
  });
  assert.equal(issues.length, 2);
  assert.ok(issues.every((code) => code.includes('task-forwarding')));
});
