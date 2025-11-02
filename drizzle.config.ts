import { defineConfig } from 'drizzle-kit';

export default defineConfig({
  schema: './backend/db/schema.js',
  out: './backend/db/migrations',
  dialect: 'postgresql',
  dbCredentials: {
    url: process.env.DATABASE_URL!,
  },
});
