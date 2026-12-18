import { describe, expect, it } from 'vitest';
import {
  LoginRequestSchema,
  RegisterPushTokenRequestSchema,
  RegisterRequestSchema,
  UpdateProfileRequestSchema,
} from './auth.schemas';

describe('Contratos de M1 (auth)', () => {
  it('normaliza email y valida contraseña mínima en registro', () => {
    const parsed = RegisterRequestSchema.parse({
      email: '  Sofia@Ejemplo.COM ',
      password: 'Password123',
      displayName: '  Sofía  ',
    });

    expect(parsed).toEqual({
      email: 'sofia@ejemplo.com',
      password: 'Password123',
      displayName: 'Sofía',
    });

    expect(() =>
      RegisterRequestSchema.parse({
        email: 'sofia@ejemplo.com',
        password: '123',
        displayName: 'Sofía',
      }),
    ).toThrow();
  });

  it('valida login y actualización parcial de perfil', () => {
    expect(
      LoginRequestSchema.parse({
        email: 'LUCAS@ejemplo.com',
        password: 'secret',
      }).email,
    ).toBe('lucas@ejemplo.com');

    expect(
      UpdateProfileRequestSchema.parse({ displayName: 'Lucas M.' }),
    ).toEqual({ displayName: 'Lucas M.' });
    expect(UpdateProfileRequestSchema.parse({ avatarUrl: null })).toEqual({
      avatarUrl: null,
    });
    expect(() => UpdateProfileRequestSchema.parse({})).toThrow();
  });

  it('valida registro de token push con plataformas permitidas', () => {
    expect(
      RegisterPushTokenRequestSchema.parse({
        token: 'ExponentPushToken[abc123]',
        platform: 'android',
      }),
    ).toEqual({
      token: 'ExponentPushToken[abc123]',
      platform: 'android',
    });

    expect(() =>
      RegisterPushTokenRequestSchema.parse({
        token: 'abc',
        platform: 'web',
      }),
    ).toThrow();
  });
});
