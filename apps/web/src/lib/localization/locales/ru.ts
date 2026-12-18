import flags from './analytics/flags-ru.json';
import reports from './analytics/reports-ru.json';
import analytics from './analytics/ru.json';
import messages from './ru.json';
import tickets from './tickets-ru.json';


export default {
  ...messages,
  tickets,
  analytics: { ...analytics, reports, flags },
  startup: { failed: 'Не удалось загрузить Season One.' },
  skipToContent: 'Перейти к основному содержимому',
  posterGrid: 'Сетка афиш',
};
