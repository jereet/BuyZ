import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { ExpoPushProvider } from './providers/expo-push.provider';
import { PUSH_NOTIFICATION_PROVIDER } from './providers/push-notification.provider';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: ['../../.env', '.env'],
    }),
  ],
  providers: [
    {
      provide: PUSH_NOTIFICATION_PROVIDER,
      useClass: ExpoPushProvider,
    },
  ],
  exports: [PUSH_NOTIFICATION_PROVIDER],
})
export class WorkerModule {}
