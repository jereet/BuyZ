import { HttpStatus } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { describe, expect, it, vi } from 'vitest';
import { UserRow } from '../../../shared/database/schema/identity.schema';
import { AppError } from '../../../shared/http/app-error';
import { IUserRepository } from '../repositories/user.repository';
import { ScryptPasswordHasher } from '../security/password-hasher';
import { JwtTokenService } from '../security/token.service';
import { AuthService } from './auth.service';

function createInMemoryUserRepo() {
  const store = new Map<string, UserRow>();

  const repo: IUserRepository = {
    create: vi.fn(async (input) => {
      const now = new Date();
      const row: UserRow = {
        id: input.id,
        email: input.email,
        passwordHash: input.passwordHash,
        displayName: input.displayName,
        avatarUrl: input.avatarUrl ?? null,
        createdAt: now,
        updatedAt: now,
      };
      store.set(row.id, row);
      return row;
    }),
    findByEmail: vi.fn(async (email) => {
      for (const user of store.values()) {
        if (user.email === email) return user;
      }
      return null;
    }),
    findById: vi.fn(async (id) => store.get(id) ?? null),
    findByIds: vi.fn(async (ids) =>
      ids.map((id) => store.get(id)).filter((u): u is UserRow => Boolean(u)),
    ),
    updateProfile: vi.fn(async () => null),
  };

  return repo;
}

describe('AuthService', () => {
  const tokenService = new JwtTokenService(
    new ConfigService({
      JWT_ACCESS_SECRET: 'test-access-secret-32-chars-minimum',
      JWT_REFRESH_SECRET: 'test-refresh-secret-32-chars-minimum',
      JWT_ACCESS_TTL: '15m',
      JWT_REFRESH_TTL: '7d',
    }),
  );
  const hasher = new ScryptPasswordHasher();

  it('registra un usuario, emite tokens y rechaza email duplicado con 409', async () => {
    const repo = createInMemoryUserRepo();
    const service = new AuthService(repo, hasher, tokenService);

    const res = await service.register({
      email: 'sofia@ejemplo.com',
      password: 'Password123',
      displayName: 'Sofía',
    });

    expect(res.user.email).toBe('sofia@ejemplo.com');
    expect(res.user.displayName).toBe('Sofía');
    expect(res.tokens.accessToken).toBeTruthy();
    expect(res.tokens.refreshToken).toBeTruthy();

    await expect(
      service.register({
        email: 'sofia@ejemplo.com',
        password: 'Password123',
        displayName: 'Otra Sofía',
      }),
    ).rejects.toMatchObject({
      statusCode: HttpStatus.CONFLICT,
      code: 'EMAIL_ALREADY_IN_USE',
    } satisfies Partial<AppError>);
  });

  it('autentica con credenciales válidas y rechaza contraseña incorrecta con 401', async () => {
    const repo = createInMemoryUserRepo();
    const service = new AuthService(repo, hasher, tokenService);

    await service.register({
      email: 'lucas@ejemplo.com',
      password: 'Password123',
      displayName: 'Lucas',
    });

    const logged = await service.login({
      email: 'lucas@ejemplo.com',
      password: 'Password123',
    });
    expect(logged.user.displayName).toBe('Lucas');

    await expect(
      service.login({
        email: 'lucas@ejemplo.com',
        password: 'WrongPassword',
      }),
    ).rejects.toMatchObject({
      statusCode: HttpStatus.UNAUTHORIZED,
      code: 'INVALID_CREDENTIALS',
    });
  });

  it('renueva tokens solo con refreshToken y rechaza usar accessToken en refresh', async () => {
    const repo = createInMemoryUserRepo();
    const service = new AuthService(repo, hasher, tokenService);

    const registered = await service.register({
      email: 'martin@ejemplo.com',
      password: 'Password123',
      displayName: 'Martín',
    });

    const refreshed = await service.refresh({
      refreshToken: registered.tokens.refreshToken,
    });
    expect(refreshed.user.id).toBe(registered.user.id);
    expect(refreshed.tokens.accessToken).toBeTruthy();

    await expect(
      service.refresh({ refreshToken: registered.tokens.accessToken }),
    ).rejects.toMatchObject({
      statusCode: HttpStatus.UNAUTHORIZED,
      code: 'UNAUTHORIZED',
    });
  });
});
