import analytics from './analytics/en.json';
import reports from './analytics/reports-en.json';
import messages from './en.json';


export default {
  ...messages,
  analytics: { ...analytics, reports },
  startup: { failed: 'Season One couldn’t load.' },
  posterGrid: 'Poster grid',
};
