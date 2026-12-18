import { Inject, Injectable } from '@nestjs/common';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { DomainEventName, DomainEventPayloadMap } from '@buyz/contracts';

export const DOMAIN_EVENT_BUS = Symbol('DOMAIN_EVENT_BUS');

export interface IDomainEventBus {
  emit<K extends DomainEventName>(
    event: K,
    payload: DomainEventPayloadMap[K],
  ): Promise<void>;
}

@Injectable()
export class NestDomainEventBus implements IDomainEventBus {
  constructor(@Inject(EventEmitter2) private readonly emitter: EventEmitter2) {}

  async emit<K extends DomainEventName>(
    event: K,
    payload: DomainEventPayloadMap[K],
  ): Promise<void> {
    await this.emitter.emitAsync(event, payload);
  }
}
