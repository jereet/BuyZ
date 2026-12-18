import type { NodePgDatabase } from 'drizzle-orm/node-postgres';
import type * as schema from './schema';

export type DrizzleDb = NodePgDatabase<typeof schema>;
export type TransactionContext = Parameters<Parameters<DrizzleDb['transaction']>[0]>[0];
export type DbExecutor = DrizzleDb | TransactionContext;

export const PG_POOL = Symbol('PG_POOL');
export const DRIZZLE_DB = Symbol('DRIZZLE_DB');
export const UNIT_OF_WORK = Symbol('UNIT_OF_WORK');

export interface IUnitOfWork {
  runInTransaction<T>(work: (tx: TransactionContext) => Promise<T>): Promise<T>;
}
