import { Inject, Injectable } from '@nestjs/common';
import { DevicePlatform } from '@buyz/contracts';
import { DbExecutor } from '../../shared/database/database.types';
import {
  DEVICE_PUSH_TOKEN_REPOSITORY,
  IDevicePushTokenRepository,
} from './repositories/device-push-token.repository';
import {
  IUserRepository,
  USER_REPOSITORY,
} from './repositories/user.repository';

export interface PublicUserSummary {
  id: string;
  email: string;
  displayName: string;
  avatarUrl: string | null;
}

export interface ActivePushToken {
  userId: string;
  token: string;
  platform: DevicePlatform;
}

/**
 * Contrato público del módulo M1 (Identidad y Perfiles) para consumo
 * exclusivo por otros módulos del monolito sin acceder a sus tablas.
 */
@Injectable()
export class IdentityFacade {
  constructor(
    @Inject(USER_REPOSITORY) private readonly usersRepo: IUserRepository,
    @Inject(DEVICE_PUSH_TOKEN_REPOSITORY)
    private readonly pushTokensRepo: IDevicePushTokenRepository,
  ) {}

  async findUserById(
    userId: string,
    tx?: DbExecutor,
  ): Promise<PublicUserSummary | null> {
    const user = await this.usersRepo.findById(userId, tx);
    if (!user) return null;
    return {
      id: user.id,
      email: user.email,
      displayName: user.displayName,
      avatarUrl: user.avatarUrl,
    };
  }

  async findUsersByIds(
    userIds: string[],
    tx?: DbExecutor,
  ): Promise<PublicUserSummary[]> {
    const rows = await this.usersRepo.findByIds(userIds, tx);
    return rows.map((row) => ({
      id: row.id,
      email: row.email,
      displayName: row.displayName,
      avatarUrl: row.avatarUrl,
    }));
  }

  async getActivePushTokensByUserIds(
    userIds: string[],
    tx?: DbExecutor,
  ): Promise<ActivePushToken[]> {
    const rows = await this.pushTokensRepo.findActiveByUserIds(userIds, tx);
    return rows.map((row) => ({
      userId: row.userId,
      token: row.token,
      platform: row.platform as DevicePlatform,
    }));
  }

  async deactivatePushTokens(tokens: string[], tx?: DbExecutor): Promise<void> {
    await this.pushTokensRepo.deactivateTokens(tokens, tx);
  }
}
