import { createRoot } from 'react-dom/client';

import { initializeI18n } from '~/lib/localization';


const root = document.getElementById('root');

if (!root) {
  throw new Error('Отсутствует корневой элемент приложения');
}

async function startApp(root: HTMLElement) {
  try {
    const [{ App }] = await Promise.all([
      import(/* webpackChunkName: "catalog" */ '~/App'),
      initializeI18n(),
    ]);
    createRoot(root).render(<App />);
  } catch {
    window.dispatchEvent(new Event('startupfailed'));
  }
}

void startApp(root);
