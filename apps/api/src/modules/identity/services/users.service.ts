import { HttpStatus, Inject, Injectable } from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import {
  DevicePlatform,
  PushTokenResponse,
  RegisterPushTokenRequest,
  UpdateProfileRequest,
  UserProfile,
} from '@buyz/contracts';
import { AppError } from '../../../shared/http/app-error';
import {
  DEVICE_PUSH_TOKEN_REPOSITORY,
  IDevicePushTokenRepository,
} from '../repositories/device-push-token.repository';
import {
  IUserRepository,
  USER_REPOSITORY,
} from '../repositories/user.repository';
import { toUserProfile } from './user.mapper';

@Injectable()
export class UsersService {
  constructor(
    @Inject(USER_REPOSITORY) private readonly usersRepo: IUserRepository,
    @Inject(DEVICE_PUSH_TOKEN_REPOSITORY)
    private readonly pushTokensRepo: IDevicePushTokenRepository,
  ) {}

  async getProfile(userId: string): Promise<UserProfile> {
    const user = await this.usersRepo.findById(userId);
    if (!user) {
      throw new AppError(
        HttpStatus.NOT_FOUND,
        'NOT_FOUND',
        'No se encontró el usuario solicitado.',
      );
    }
    return toUserProfile(user);
  }

  async updateProfile(
    userId: string,
    input: UpdateProfileRequest,
  ): Promise<UserProfile> {
    const updated = await this.usersRepo.updateProfile(userId, input);
    if (!updated) {
      throw new AppError(
        HttpStatus.NOT_FOUND,
        'NOT_FOUND',
        'No se encontró el usuario solicitado.',
      );
    }
    return toUserProfile(updated);
  }

  async registerPushToken(
    userId: string,
    input: RegisterPushTokenRequest,
  ): Promise<PushTokenResponse> {
    const saved = await this.pushTokensRepo.upsert({
      id: randomUUID(),
      userId,
      token: input.token,
      platform: input.platform,
    });

    return {
      id: saved.id,
      token: saved.token,
      platform: saved.platform as DevicePlatform,
      isActive: saved.isActive,
      updatedAt: saved.updatedAt.toISOString(),
    };
  }

  async deactivatePushToken(userId: string, token: string): Promise<void> {
    await this.pushTokensRepo.deactivateForUser(userId, token);
  }
}
