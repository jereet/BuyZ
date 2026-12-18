import { Inject, Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { AuthTokens } from '@buyz/contracts';
import jwt, { SignOptions } from 'jsonwebtoken';

export interface TokenSubject {
  userId: string;
  email: string;
}

interface JwtTokenPayload {
  sub: string;
  email: string;
  tokenType: 'access' | 'refresh';
}

export const TOKEN_SERVICE = Symbol('TOKEN_SERVICE');

export interface ITokenService {
  issueTokenPair(subject: TokenSubject): AuthTokens;
  verifyAccessToken(token: string): TokenSubject | null;
  verifyRefreshToken(token: string): TokenSubject | null;
}

@Injectable()
export class JwtTokenService implements ITokenService {
  private readonly accessSecret: string;
  private readonly refreshSecret: string;
  private readonly accessTtl: SignOptions['expiresIn'];
  private readonly refreshTtl: SignOptions['expiresIn'];

  constructor(@Inject(ConfigService) config: ConfigService) {
    this.accessSecret =
      config.get<string>('JWT_ACCESS_SECRET') ??
      'change_me_access_secret_min_32_chars_dev';
    this.refreshSecret =
      config.get<string>('JWT_REFRESH_SECRET') ??
      'change_me_refresh_secret_min_32_chars_dev';
    this.accessTtl = (config.get<string>('JWT_ACCESS_TTL') ??
      '15m') as SignOptions['expiresIn'];
    this.refreshTtl = (config.get<string>('JWT_REFRESH_TTL') ??
      '30d') as SignOptions['expiresIn'];
  }

  issueTokenPair(subject: TokenSubject): AuthTokens {
    const accessPayload: JwtTokenPayload = {
      sub: subject.userId,
      email: subject.email,
      tokenType: 'access',
    };
    const refreshPayload: JwtTokenPayload = {
      sub: subject.userId,
      email: subject.email,
      tokenType: 'refresh',
    };

    const accessToken = jwt.sign(accessPayload, this.accessSecret, {
      expiresIn: this.accessTtl,
    });
    const refreshToken = jwt.sign(refreshPayload, this.refreshSecret, {
      expiresIn: this.refreshTtl,
    });

    return { accessToken, refreshToken };
  }

  verifyAccessToken(token: string): TokenSubject | null {
    return this.verify(token, this.accessSecret, 'access');
  }

  verifyRefreshToken(token: string): TokenSubject | null {
    return this.verify(token, this.refreshSecret, 'refresh');
  }

  private verify(
    token: string,
    secret: string,
    expectedType: 'access' | 'refresh',
  ): TokenSubject | null {
    try {
      const decoded = jwt.verify(token, secret) as Partial<JwtTokenPayload>;
      if (
        decoded.tokenType !== expectedType ||
        typeof decoded.sub !== 'string' ||
        typeof decoded.email !== 'string'
      ) {
        return null;
      }
      return { userId: decoded.sub, email: decoded.email };
    } catch {
      return null;
    }
  }
}
