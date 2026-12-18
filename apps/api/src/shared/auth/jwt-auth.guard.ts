import {
  CanActivate,
  ExecutionContext,
  HttpStatus,
  Inject,
  Injectable,
} from '@nestjs/common';
import type { Request } from 'express';
import {
  ITokenService,
  TOKEN_SERVICE,
  TokenSubject,
} from '../../modules/identity/security/token.service';
import { AppError } from '../http/app-error';

export type AuthenticatedUser = TokenSubject;

export interface AuthenticatedRequest extends Request {
  user?: AuthenticatedUser;
}

@Injectable()
export class JwtAuthGuard implements CanActivate {
  constructor(
    @Inject(TOKEN_SERVICE) private readonly tokenService: ITokenService,
  ) {}

  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest<AuthenticatedRequest>();
    const authHeader = request.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      throw new AppError(
        HttpStatus.UNAUTHORIZED,
        'UNAUTHORIZED',
        'Se requiere un token de autenticación válido.',
      );
    }

    const token = authHeader.slice('Bearer '.length).trim();
    const subject = this.tokenService.verifyAccessToken(token);
    if (!subject) {
      throw new AppError(
        HttpStatus.UNAUTHORIZED,
        'UNAUTHORIZED',
        'El token de acceso es inválido o expiró.',
      );
    }

    request.user = subject;
    return true;
  }
}
