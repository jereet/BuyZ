import { Inject, Injectable } from '@nestjs/common';
import { DevicePlatform } from '@buyz/contracts';
import { and, eq, inArray } from 'drizzle-orm';
import {
  DRIZZLE_DB,
  DbExecutor,
  DrizzleDb,
} from '../../../shared/database/database.types';
import {
  DevicePushTokenRow,
  devicePushTokens,
} from '../../../shared/database/schema/identity.schema';

export interface UpsertPushTokenInput {
  id: string;
  userId: string;
  token: string;
  platform: DevicePlatform;
}

export const DEVICE_PUSH_TOKEN_REPOSITORY = Symbol(
  'DEVICE_PUSH_TOKEN_REPOSITORY',
);

export interface IDevicePushTokenRepository {
  upsert(
    input: UpsertPushTokenInput,
    tx?: DbExecutor,
  ): Promise<DevicePushTokenRow>;
  deactivateForUser(
    userId: string,
    token: string,
    tx?: DbExecutor,
  ): Promise<boolean>;
  findActiveByUserIds(
    userIds: string[],
    tx?: DbExecutor,
  ): Promise<DevicePushTokenRow[]>;
  deactivateTokens(tokens: string[], tx?: DbExecutor): Promise<void>;
}

@Injectable()
export class DrizzleDevicePushTokenRepository
  implements IDevicePushTokenRepository
{
  constructor(@Inject(DRIZZLE_DB) private readonly db: DrizzleDb) {}

  async upsert(
    input: UpsertPushTokenInput,
    tx?: DbExecutor,
  ): Promise<DevicePushTokenRow> {
    const executor = tx ?? this.db;
    const now = new Date();
    const [row] = await executor
      .insert(devicePushTokens)
      .values({
        id: input.id,
        userId: input.userId,
        token: input.token,
        platform: input.platform,
        isActive: true,
        createdAt: now,
        updatedAt: now,
      })
      .onConflictDoUpdate({
        target: devicePushTokens.token,
        set: {
          userId: input.userId,
          platform: input.platform,
          isActive: true,
          updatedAt: now,
        },
      })
      .returning();
    return row;
  }

  async deactivateForUser(
    userId: string,
    token: string,
    tx?: DbExecutor,
  ): Promise<boolean> {
    const executor = tx ?? this.db;
    const rows = await executor
      .update(devicePushTokens)
      .set({ isActive: false, updatedAt: new Date() })
      .where(
        and(
          eq(devicePushTokens.userId, userId),
          eq(devicePushTokens.token, token),
        ),
      )
      .returning({ id: devicePushTokens.id });
    return rows.length > 0;
  }

  async findActiveByUserIds(
    userIds: string[],
    tx?: DbExecutor,
  ): Promise<DevicePushTokenRow[]> {
    if (userIds.length === 0) {
      return [];
    }
    const executor = tx ?? this.db;
    return executor
      .select()
      .from(devicePushTokens)
      .where(
        and(
          inArray(devicePushTokens.userId, userIds),
          eq(devicePushTokens.isActive, true),
        ),
      );
  }

  async deactivateTokens(tokens: string[], tx?: DbExecutor): Promise<void> {
    if (tokens.length === 0) {
      return;
    }
    const executor = tx ?? this.db;
    await executor
      .update(devicePushTokens)
      .set({ isActive: false, updatedAt: new Date() })
      .where(inArray(devicePushTokens.token, tokens));
  }
}
