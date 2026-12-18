import { defineConfig } from 'orval';


const input = {
  target: './packages/contracts/openapi.yaml',
  parserOptions: {
    externalRefs: {
      allow: [
        './paths/csp-reports.yaml',
        './paths/feature-flag.yaml',
        './paths/feature-flag-events.yaml',
        './paths/login.yaml',
        './paths/session.yaml',
        './paths/logout.yaml',
        './paths/analytics-collection.yaml',
        './paths/analytics-subjects.yaml',
        './paths/analytics-history.yaml',
        './paths/analytics-report.yaml',
        './paths/shows.yaml',
        './paths/favorite.yaml',
        './paths/favorites.yaml',
        './paths/favorites-count.yaml',
        './paths/tickets.yaml',
        './paths/ticket.yaml',
        './paths/ticket-options.yaml',
        './paths/health.yaml',
        './models.yaml',
        './ticket-models.yaml',
        '../ticket-models.yaml',
        './analytics.yaml',
        './analytics-actions.yaml',
        './analytics-navigation-actions.yaml',
        './analytics-preference-actions.yaml',
        './analytics-values.yaml',
        './errors.yaml',
        '../models.yaml',
        '../analytics.yaml',
        '../analytics-actions.yaml',
        '../analytics-navigation-actions.yaml',
        '../analytics-preference-actions.yaml',
        '../analytics-values.yaml',
        '../errors.yaml',
      ],
    },
  },
};
export default defineConfig({
  web: {
    input,
    output: {
      client: 'axios-functions',
      target: './apps/web/src/api/generated/catalog.ts',
      mode: 'split',
      tsconfig: './apps/web/tsconfig.json',
      // Orval must inspect the re-exported function to preserve its options argument.
      override: { mutator: { path: '~/lib/http', name: 'request', external: ['axios'] } },
    },
  },
  server: {
    input,
    output: {
      client: 'hono',
      mode: 'split',
      target: './apps/server/src/generated/routes.ts',
      override: {
        hono: { handlers: './apps/server/src/generated/handlers' },
        zod: { coerce: { query: ['number'] } },
      },
    },
  },
});
