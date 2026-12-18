import { Inject, Injectable } from '@nestjs/common';
import {
  DRIZZLE_DB,
  DrizzleDb,
  IUnitOfWork,
  TransactionContext,
} from './database.types';

@Injectable()
export class DrizzleUnitOfWork implements IUnitOfWork {
  constructor(@Inject(DRIZZLE_DB) private readonly db: DrizzleDb) {}

  runInTransaction<T>(work: (tx: TransactionContext) => Promise<T>): Promise<T> {
    return this.db.transaction(async (tx) => work(tx));
  }
}
