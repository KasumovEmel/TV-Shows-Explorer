import analytics from './analytics/en.json';
import flags from './analytics/flags-en.json';
import reports from './analytics/reports-en.json';
import messages from './en.json';
import tickets from './tickets-en.json';


export default {
  ...messages,
  tickets,
  analytics: { ...analytics, reports, flags },
  startup: { failed: 'Season One couldn’t load.' },
  skipToContent: 'Skip to main content',
  posterGrid: 'Poster grid',
};
