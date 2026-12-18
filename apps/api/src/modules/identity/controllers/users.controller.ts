import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Inject,
  Param,
  Patch,
  Post,
  UseGuards,
} from '@nestjs/common';
import {
  PushTokenResponse,
  RegisterPushTokenRequest,
  RegisterPushTokenRequestSchema,
  UpdateProfileRequest,
  UpdateProfileRequestSchema,
  UserProfile,
} from '@buyz/contracts';
import { CurrentUser } from '../../../shared/auth/current-user.decorator';
import {
  AuthenticatedUser,
  JwtAuthGuard,
} from '../../../shared/auth/jwt-auth.guard';
import { ZodValidationPipe } from '../../../shared/http/zod-validation.pipe';
import { UsersService } from '../services/users.service';

@Controller('users/me')
@UseGuards(JwtAuthGuard)
export class UsersController {
  constructor(@Inject(UsersService) private readonly usersService: UsersService) {}

  @Get()
  getMe(@CurrentUser() user: AuthenticatedUser): Promise<UserProfile> {
    return this.usersService.getProfile(user.userId);
  }

  @Patch()
  updateMe(
    @CurrentUser() user: AuthenticatedUser,
    @Body(new ZodValidationPipe(UpdateProfileRequestSchema))
    body: UpdateProfileRequest,
  ): Promise<UserProfile> {
    return this.usersService.updateProfile(user.userId, body);
  }

  @Post('push-tokens')
  @HttpCode(HttpStatus.OK)
  registerPushToken(
    @CurrentUser() user: AuthenticatedUser,
    @Body(new ZodValidationPipe(RegisterPushTokenRequestSchema))
    body: RegisterPushTokenRequest,
  ): Promise<PushTokenResponse> {
    return this.usersService.registerPushToken(user.userId, body);
  }

  @Delete('push-tokens/:token')
  @HttpCode(HttpStatus.NO_CONTENT)
  async deactivatePushToken(
    @CurrentUser() user: AuthenticatedUser,
    @Param('token') token: string,
  ): Promise<void> {
    await this.usersService.deactivatePushToken(user.userId, token);
  }
}
