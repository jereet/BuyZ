import { Inject, Injectable, OnModuleDestroy } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JobsOptions, Queue } from 'bullmq';
import { QueueJobPayloadMap, QueueName } from '@buyz/contracts';

export const QUEUE_PRODUCER = Symbol('QUEUE_PRODUCER');

export interface IQueueProducer {
  enqueue<K extends QueueName>(
    queueName: K,
    payload: QueueJobPayloadMap[K],
    options?: JobsOptions,
  ): Promise<string | undefined>;
}

@Injectable()
export class BullMqQueueProducer implements IQueueProducer, OnModuleDestroy {
  private readonly queues = new Map<QueueName, Queue>();
  private readonly connection: { host: string; port: number };

  constructor(@Inject(ConfigService) config: ConfigService) {
    this.connection = {
      host: config.get<string>('REDIS_HOST') ?? 'localhost',
      port: Number(config.get<string>('REDIS_PORT') ?? 6379),
    };
  }

  async enqueue<K extends QueueName>(
    queueName: K,
    payload: QueueJobPayloadMap[K],
    options?: JobsOptions,
  ): Promise<string | undefined> {
    const queue = this.getOrCreateQueue(queueName);
    const job = await queue.add(queueName, payload, options);
    return job.id;
  }

  private getOrCreateQueue(queueName: QueueName): Queue {
    let queue = this.queues.get(queueName);
    if (!queue) {
      queue = new Queue(queueName, { connection: this.connection });
      this.queues.set(queueName, queue);
    }
    return queue;
  }

  async onModuleDestroy(): Promise<void> {
    await Promise.all([...this.queues.values()].map((q) => q.close()));
    this.queues.clear();
  }
}
