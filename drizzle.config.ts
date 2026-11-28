import { defineConfig } from 'drizzle-kit';

// Used by `npm run db:generate` (creates SQL migrations from src/db/schema.ts; needs no database).
// Migrations are APPLIED by scripts/db/migrate.ts during every Vercel build.
export default defineConfig({
  dialect: 'postgresql',
  schema: './src/db/schema.ts',
  out: './drizzle',
  schemaFilter: ['explainimate'],
  dbCredentials: { url: process.env.EXPLAINIMATE_POSTGRES_URL_NON_POOLING ?? process.env.DIRECT_URL ?? process.env.POSTGRES_URL_NON_POOLING ?? '' },
});
