import { initializeI18n } from './lib/localization';


const root = document.getElementById('root');

if (!root) {
  throw new Error('Отсутствует корневой элемент приложения');
}

async function startApp(root: HTMLElement) {
  try {
    const [{ App }] = await Promise.all([
      import(/* webpackChunkName: "catalog" */ './app'),
      initializeI18n(),
    ]);
    App({ root });
  } catch {
    window.dispatchEvent(new Event('startupfailed'));
  }
}

void startApp(root);
