import analytics from './analytics/en.json';
import reports from './analytics/reports-en.json';
import messages from './en.json';
import tickets from './tickets-en.json';


export default {
  ...messages,
  tickets,
  analytics: { ...analytics, reports },
  startup: { failed: 'Season One couldn’t load.' },
  skipToContent: 'Skip to main content',
  posterGrid: 'Poster grid',
};
