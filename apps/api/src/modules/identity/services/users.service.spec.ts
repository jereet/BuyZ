import { HttpStatus } from '@nestjs/common';
import { describe, expect, it, vi } from 'vitest';
import {
  DevicePushTokenRow,
  UserRow,
} from '../../../shared/database/schema/identity.schema';
import { IDevicePushTokenRepository } from '../repositories/device-push-token.repository';
import { IUserRepository } from '../repositories/user.repository';
import { UsersService } from './users.service';

describe('UsersService', () => {
  const now = new Date();
  const baseUser: UserRow = {
    id: '11111111-1111-4111-8111-111111111111',
    email: 'sofia@ejemplo.com',
    passwordHash: 'hash',
    displayName: 'Sofía',
    avatarUrl: null,
    createdAt: now,
    updatedAt: now,
  };

  function setup() {
    const usersRepo: IUserRepository = {
      create: vi.fn(),
      findByEmail: vi.fn(),
      findById: vi.fn(async (id) => (id === baseUser.id ? baseUser : null)),
      findByIds: vi.fn(),
      updateProfile: vi.fn(async (id, input) =>
        id === baseUser.id
          ? {
              ...baseUser,
              displayName: input.displayName ?? baseUser.displayName,
              avatarUrl:
                input.avatarUrl !== undefined
                  ? input.avatarUrl
                  : baseUser.avatarUrl,
              updatedAt: new Date(),
            }
          : null,
      ),
    };

    const pushRepo: IDevicePushTokenRepository = {
      upsert: vi.fn(async (input) => {
        const row: DevicePushTokenRow = {
          id: input.id,
          userId: input.userId,
          token: input.token,
          platform: input.platform,
          isActive: true,
          createdAt: now,
          updatedAt: now,
        };
        return row;
      }),
      deactivateForUser: vi.fn(async () => true),
      findActiveByUserIds: vi.fn(async () => []),
      deactivateTokens: vi.fn(async () => undefined),
    };

    return { service: new UsersService(usersRepo, pushRepo), usersRepo, pushRepo };
  }

  it('obtiene y actualiza el perfil del usuario autenticado', async () => {
    const { service } = setup();

    const profile = await service.getProfile(baseUser.id);
    expect(profile.displayName).toBe('Sofía');

    const updated = await service.updateProfile(baseUser.id, {
      displayName: 'Sofía G.',
      avatarUrl: 'https://cdn.buyz.app/avatar.png',
    });
    expect(updated.displayName).toBe('Sofía G.');
    expect(updated.avatarUrl).toBe('https://cdn.buyz.app/avatar.png');
  });

  it('lanza 404 si el usuario no existe', async () => {
    const { service } = setup();
    await expect(service.getProfile('missing-id')).rejects.toMatchObject({
      statusCode: HttpStatus.NOT_FOUND,
      code: 'NOT_FOUND',
    });
  });

  it('registra y desactiva tokens push del dispositivo', async () => {
    const { service, pushRepo } = setup();

    const saved = await service.registerPushToken(baseUser.id, {
      token: 'ExponentPushToken[xyz]',
      platform: 'ios',
    });
    expect(saved.isActive).toBe(true);
    expect(saved.platform).toBe('ios');

    await service.deactivatePushToken(baseUser.id, 'ExponentPushToken[xyz]');
    expect(pushRepo.deactivateForUser).toHaveBeenCalledWith(
      baseUser.id,
      'ExponentPushToken[xyz]',
    );
  });
});
