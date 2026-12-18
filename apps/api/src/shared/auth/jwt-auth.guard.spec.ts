import { ExecutionContext, HttpStatus } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { describe, expect, it } from 'vitest';
import { JwtTokenService } from '../../modules/identity/security/token.service';
import { AuthenticatedRequest, JwtAuthGuard } from './jwt-auth.guard';

function createContext(authHeader?: string) {
  const request: Partial<AuthenticatedRequest> = {
    headers: authHeader ? { authorization: authHeader } : {},
  };

  const context = {
    switchToHttp: () => ({
      getRequest: () => request,
    }),
  } as unknown as ExecutionContext;

  return { context, request };
}

describe('JwtAuthGuard', () => {
  const tokenService = new JwtTokenService(
    new ConfigService({
      JWT_ACCESS_SECRET: 'guard-access-secret-32-chars-min',
      JWT_REFRESH_SECRET: 'guard-refresh-secret-32-chars-min',
    }),
  );
  const guard = new JwtAuthGuard(tokenService);

  it('adjunta request.user cuando el Bearer accessToken es válido', () => {
    const { accessToken } = tokenService.issueTokenPair({
      userId: 'u1',
      email: 'sofia@ejemplo.com',
    });
    const { context, request } = createContext(`Bearer ${accessToken}`);

    expect(guard.canActivate(context)).toBe(true);
    expect(request.user).toEqual({ userId: 'u1', email: 'sofia@ejemplo.com' });
  });

  it('rechaza peticiones sin header o con refreshToken en lugar de accessToken', () => {
    const { refreshToken } = tokenService.issueTokenPair({
      userId: 'u1',
      email: 'sofia@ejemplo.com',
    });

    expect(() => guard.canActivate(createContext().context)).toThrowError();
    try {
      guard.canActivate(createContext(`Bearer ${refreshToken}`).context);
      expect.fail('Debería haber rechazado un refreshToken');
    } catch (err) {
      expect(err).toMatchObject({
        statusCode: HttpStatus.UNAUTHORIZED,
        code: 'UNAUTHORIZED',
      });
    }
  });
});
