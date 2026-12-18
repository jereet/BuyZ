import { HttpStatus, Inject, Injectable } from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import {
  AuthResponse,
  LoginRequest,
  RefreshTokenRequest,
  RegisterRequest,
} from '@buyz/contracts';
import { AppError } from '../../../shared/http/app-error';
import {
  IUserRepository,
  USER_REPOSITORY,
} from '../repositories/user.repository';
import { IPasswordHasher, PASSWORD_HASHER } from '../security/password-hasher';
import { ITokenService, TOKEN_SERVICE } from '../security/token.service';
import { toUserProfile } from './user.mapper';

@Injectable()
export class AuthService {
  constructor(
    @Inject(USER_REPOSITORY) private readonly usersRepo: IUserRepository,
    @Inject(PASSWORD_HASHER) private readonly passwordHasher: IPasswordHasher,
    @Inject(TOKEN_SERVICE) private readonly tokenService: ITokenService,
  ) {}

  async register(input: RegisterRequest): Promise<AuthResponse> {
    const existing = await this.usersRepo.findByEmail(input.email);
    if (existing) {
      throw new AppError(
        HttpStatus.CONFLICT,
        'EMAIL_ALREADY_IN_USE',
        'Ya existe una cuenta registrada con ese correo electrónico.',
      );
    }

    const passwordHash = await this.passwordHasher.hash(input.password);
    const created = await this.usersRepo.create({
      id: randomUUID(),
      email: input.email,
      passwordHash,
      displayName: input.displayName,
    });

    const tokens = this.tokenService.issueTokenPair({
      userId: created.id,
      email: created.email,
    });

    return {
      user: toUserProfile(created),
      tokens,
    };
  }

  async login(input: LoginRequest): Promise<AuthResponse> {
    const user = await this.usersRepo.findByEmail(input.email);
    if (!user) {
      throw new AppError(
        HttpStatus.UNAUTHORIZED,
        'INVALID_CREDENTIALS',
        'Correo electrónico o contraseña incorrectos.',
      );
    }

    const valid = await this.passwordHasher.verify(
      input.password,
      user.passwordHash,
    );
    if (!valid) {
      throw new AppError(
        HttpStatus.UNAUTHORIZED,
        'INVALID_CREDENTIALS',
        'Correo electrónico o contraseña incorrectos.',
      );
    }

    const tokens = this.tokenService.issueTokenPair({
      userId: user.id,
      email: user.email,
    });

    return {
      user: toUserProfile(user),
      tokens,
    };
  }

  async refresh(input: RefreshTokenRequest): Promise<AuthResponse> {
    const subject = this.tokenService.verifyRefreshToken(input.refreshToken);
    if (!subject) {
      throw new AppError(
        HttpStatus.UNAUTHORIZED,
        'UNAUTHORIZED',
        'El refresh token es inválido o expiró.',
      );
    }

    const user = await this.usersRepo.findById(subject.userId);
    if (!user) {
      throw new AppError(
        HttpStatus.UNAUTHORIZED,
        'UNAUTHORIZED',
        'La cuenta asociada al token ya no existe.',
      );
    }

    const tokens = this.tokenService.issueTokenPair({
      userId: user.id,
      email: user.email,
    });

    return {
      user: toUserProfile(user),
      tokens,
    };
  }
}
