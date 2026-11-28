import { initializeI18n } from './lib/localization';


const root = document.getElementById('root');

if (!root) {
  throw new Error('Отсутствует корневой элемент приложения');
}

void Promise.all([import(/* webpackChunkName: "catalog" */ './app'), initializeI18n()]).then(
  ([{ App }]) => App({ root }),
);
