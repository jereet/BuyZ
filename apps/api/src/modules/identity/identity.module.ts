import { Global, Module } from '@nestjs/common';
import { JwtAuthGuard } from '../../shared/auth/jwt-auth.guard';
import { AuthController } from './controllers/auth.controller';
import { UsersController } from './controllers/users.controller';
import { IdentityFacade } from './identity.facade';
import {
  DEVICE_PUSH_TOKEN_REPOSITORY,
  DrizzleDevicePushTokenRepository,
} from './repositories/device-push-token.repository';
import {
  DrizzleUserRepository,
  USER_REPOSITORY,
} from './repositories/user.repository';
import {
  PASSWORD_HASHER,
  ScryptPasswordHasher,
} from './security/password-hasher';
import { JwtTokenService, TOKEN_SERVICE } from './security/token.service';
import { AuthService } from './services/auth.service';
import { UsersService } from './services/users.service';

@Global()
@Module({
  controllers: [AuthController, UsersController],
  providers: [
    {
      provide: USER_REPOSITORY,
      useClass: DrizzleUserRepository,
    },
    {
      provide: DEVICE_PUSH_TOKEN_REPOSITORY,
      useClass: DrizzleDevicePushTokenRepository,
    },
    {
      provide: PASSWORD_HASHER,
      useClass: ScryptPasswordHasher,
    },
    {
      provide: TOKEN_SERVICE,
      useClass: JwtTokenService,
    },
    AuthService,
    UsersService,
    IdentityFacade,
    JwtAuthGuard,
  ],
  exports: [IdentityFacade, JwtAuthGuard, TOKEN_SERVICE],
})
export class IdentityModule {}
