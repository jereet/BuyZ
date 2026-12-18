import path from 'node:path';
import { drizzle } from 'drizzle-orm/node-postgres';
import { migrate } from 'drizzle-orm/node-postgres/migrator';
import { Pool } from 'pg';

async function runMigrations() {
  const connectionString =
    process.env.DATABASE_URL ??
    'postgresql://buyz:buyz_dev_password@localhost:5432/buyz';
  const pool = new Pool({ connectionString });

  try {
    const db = drizzle(pool);
    const migrationsFolder = path.resolve(__dirname, './migrations');
    await migrate(db, { migrationsFolder });
    console.log('Migraciones de PostgreSQL ejecutadas correctamente.');
  } finally {
    await pool.end();
  }
}

runMigrations().catch((err: unknown) => {
  console.error('Error al ejecutar migraciones:', err);
  process.exit(1);
});
