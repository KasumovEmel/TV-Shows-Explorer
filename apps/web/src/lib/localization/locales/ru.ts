import reports from './analytics/reports-ru.json';
import analytics from './analytics/ru.json';
import messages from './ru.json';


export default {
  ...messages,
  analytics: { ...analytics, reports },
  startup: { failed: 'Не удалось загрузить Season One.' },
  posterGrid: 'Сетка афиш',
};
