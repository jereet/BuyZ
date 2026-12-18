import 'reflect-metadata';
import { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { randomUUID } from 'node:crypto';
import { Pool } from 'pg';
import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { AppModule } from '../../app.module';
import { PG_POOL } from '../../shared/database/database.types';
import { GlobalExceptionFilter } from '../../shared/http/global-exception.filter';
import { IdentityFacade } from './identity.facade';

describe('M1 Identidad y Perfiles (integración HTTP + PostgreSQL)', () => {
  let app: INestApplication;
  let pool: Pool;
  let identityFacade: IdentityFacade;
  const createdUserIds: string[] = [];

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleRef.createNestApplication();
    app.setGlobalPrefix('api/v1');
    app.useGlobalFilters(new GlobalExceptionFilter());
    await app.init();

    pool = app.get<Pool>(PG_POOL);
    identityFacade = app.get(IdentityFacade);
  });

  afterAll(async () => {
    if (pool && createdUserIds.length > 0) {
      await pool.query('DELETE FROM users WHERE id = ANY($1::uuid[])', [
        createdUserIds,
      ]);
    }
    if (app) {
      await app.close();
    }
  });

  it('ejecuta el ciclo completo: register → login → /users/me → PATCH → push tokens → refresh', async () => {
    const uniqueEmail = `test-${randomUUID()}@buyz.local`;
    const pushToken = `ExponentPushToken[${randomUUID()}]`;

    // 1. Registro
    const registerRes = await request(app.getHttpServer())
      .post('/api/v1/auth/register')
      .send({
        email: uniqueEmail.toUpperCase(),
        password: 'Password123',
        displayName: 'Sofía Test',
      })
      .expect(201);

    const userId: string = registerRes.body.user.id;
    createdUserIds.push(userId);
    expect(registerRes.body.user.email).toBe(uniqueEmail);
    expect(registerRes.body.tokens.accessToken).toBeTruthy();

    // 2. Registro duplicado devuelve 409 EMAIL_ALREADY_IN_USE
    const dupRes = await request(app.getHttpServer())
      .post('/api/v1/auth/register')
      .send({
        email: uniqueEmail,
        password: 'Password123',
        displayName: 'Otra Sofía',
      })
      .expect(409);
    expect(dupRes.body.error.code).toBe('EMAIL_ALREADY_IN_USE');

    // 3. Login válido
    const loginRes = await request(app.getHttpServer())
      .post('/api/v1/auth/login')
      .send({ email: uniqueEmail, password: 'Password123' })
      .expect(200);
    const { accessToken, refreshToken } = loginRes.body.tokens;

    // 4. GET /users/me sin token -> 401
    await request(app.getHttpServer()).get('/api/v1/users/me').expect(401);

    // 5. GET /users/me autenticado
    const meRes = await request(app.getHttpServer())
      .get('/api/v1/users/me')
      .set('Authorization', `Bearer ${accessToken}`)
      .expect(200);
    expect(meRes.body.id).toBe(userId);

    // 6. PATCH /users/me
    const patchRes = await request(app.getHttpServer())
      .patch('/api/v1/users/me')
      .set('Authorization', `Bearer ${accessToken}`)
      .send({
        displayName: 'Sofía Actualizada',
        avatarUrl: 'https://cdn.buyz.app/sofia.png',
      })
      .expect(200);
    expect(patchRes.body.displayName).toBe('Sofía Actualizada');
    expect(patchRes.body.avatarUrl).toBe('https://cdn.buyz.app/sofia.png');

    // 7. POST /users/me/push-tokens y verificación por IdentityFacade
    const tokenRes = await request(app.getHttpServer())
      .post('/api/v1/users/me/push-tokens')
      .set('Authorization', `Bearer ${accessToken}`)
      .send({ token: pushToken, platform: 'android' })
      .expect(200);
    expect(tokenRes.body.isActive).toBe(true);

    const activeTokens = await identityFacade.getActivePushTokensByUserIds([
      userId,
    ]);
    expect(activeTokens).toHaveLength(1);
    expect(activeTokens[0].token).toBe(pushToken);

    // 8. DELETE /users/me/push-tokens/:token
    await request(app.getHttpServer())
      .delete(`/api/v1/users/me/push-tokens/${encodeURIComponent(pushToken)}`)
      .set('Authorization', `Bearer ${accessToken}`)
      .expect(204);

    const afterDeleteTokens = await identityFacade.getActivePushTokensByUserIds(
      [userId],
    );
    expect(afterDeleteTokens).toHaveLength(0);

    // 9. POST /auth/refresh
    const refreshRes = await request(app.getHttpServer())
      .post('/api/v1/auth/refresh')
      .send({ refreshToken })
      .expect(200);
    expect(refreshRes.body.tokens.accessToken).toBeTruthy();

    // 10. Rechaza usar accessToken en /auth/refresh
    await request(app.getHttpServer())
      .post('/api/v1/auth/refresh')
      .send({ refreshToken: accessToken })
      .expect(401);
  });
});
