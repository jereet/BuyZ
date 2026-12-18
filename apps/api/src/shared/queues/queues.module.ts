import { Global, Module } from '@nestjs/common';
import { BullMqQueueProducer, QUEUE_PRODUCER } from './queue-producer';

@Global()
@Module({
  providers: [
    {
      provide: QUEUE_PRODUCER,
      useClass: BullMqQueueProducer,
    },
  ],
  exports: [QUEUE_PRODUCER],
})
export class QueuesModule {}
