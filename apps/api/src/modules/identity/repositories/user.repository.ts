import { Inject, Injectable } from '@nestjs/common';
import { eq, inArray } from 'drizzle-orm';
import {
  DRIZZLE_DB,
  DbExecutor,
  DrizzleDb,
} from '../../../shared/database/database.types';
import { UserRow, users } from '../../../shared/database/schema/identity.schema';

export interface CreateUserInput {
  id: string;
  email: string;
  passwordHash: string;
  displayName: string;
  avatarUrl?: string | null;
}

export interface UpdateUserProfileInput {
  displayName?: string;
  avatarUrl?: string | null;
}

export const USER_REPOSITORY = Symbol('USER_REPOSITORY');

export interface IUserRepository {
  create(input: CreateUserInput, tx?: DbExecutor): Promise<UserRow>;
  findByEmail(email: string, tx?: DbExecutor): Promise<UserRow | null>;
  findById(id: string, tx?: DbExecutor): Promise<UserRow | null>;
  findByIds(ids: string[], tx?: DbExecutor): Promise<UserRow[]>;
  updateProfile(
    id: string,
    input: UpdateUserProfileInput,
    tx?: DbExecutor,
  ): Promise<UserRow | null>;
}

@Injectable()
export class DrizzleUserRepository implements IUserRepository {
  constructor(@Inject(DRIZZLE_DB) private readonly db: DrizzleDb) {}

  async create(input: CreateUserInput, tx?: DbExecutor): Promise<UserRow> {
    const executor = tx ?? this.db;
    const [row] = await executor
      .insert(users)
      .values({
        id: input.id,
        email: input.email,
        passwordHash: input.passwordHash,
        displayName: input.displayName,
        avatarUrl: input.avatarUrl ?? null,
      })
      .returning();
    return row;
  }

  async findByEmail(email: string, tx?: DbExecutor): Promise<UserRow | null> {
    const executor = tx ?? this.db;
    const [row] = await executor
      .select()
      .from(users)
      .where(eq(users.email, email))
      .limit(1);
    return row ?? null;
  }

  async findById(id: string, tx?: DbExecutor): Promise<UserRow | null> {
    const executor = tx ?? this.db;
    const [row] = await executor
      .select()
      .from(users)
      .where(eq(users.id, id))
      .limit(1);
    return row ?? null;
  }

  async findByIds(ids: string[], tx?: DbExecutor): Promise<UserRow[]> {
    if (ids.length === 0) {
      return [];
    }
    const executor = tx ?? this.db;
    return executor.select().from(users).where(inArray(users.id, ids));
  }

  async updateProfile(
    id: string,
    input: UpdateUserProfileInput,
    tx?: DbExecutor,
  ): Promise<UserRow | null> {
    const executor = tx ?? this.db;
    const patch: Partial<typeof users.$inferInsert> = {
      updatedAt: new Date(),
    };
    if (input.displayName !== undefined) {
      patch.displayName = input.displayName;
    }
    if (input.avatarUrl !== undefined) {
      patch.avatarUrl = input.avatarUrl;
    }

    const [row] = await executor
      .update(users)
      .set(patch)
      .where(eq(users.id, id))
      .returning();
    return row ?? null;
  }
}
