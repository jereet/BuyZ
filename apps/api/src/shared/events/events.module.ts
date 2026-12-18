import { Global, Module } from '@nestjs/common';
import { EventEmitterModule } from '@nestjs/event-emitter';
import { DOMAIN_EVENT_BUS, NestDomainEventBus } from './domain-event-bus';

@Global()
@Module({
  imports: [EventEmitterModule.forRoot()],
  providers: [
    {
      provide: DOMAIN_EVENT_BUS,
      useClass: NestDomainEventBus,
    },
  ],
  exports: [DOMAIN_EVENT_BUS],
})
export class EventsModule {}
