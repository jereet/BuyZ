import { defineConfig } from 'drizzle-kit';

export default defineConfig({
  dialect: 'postgresql',
  schema: './src/shared/database/schema/index.ts',
  out: './src/shared/database/migrations',
  dbCredentials: {
    url:
      process.env.DATABASE_URL ??
      'postgresql://buyz:buyz_dev_password@localhost:5432/buyz',
  },
  strict: true,
  verbose: true,
});
