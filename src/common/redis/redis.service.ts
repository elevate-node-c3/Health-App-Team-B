import {
  Injectable,
  OnModuleDestroy,
  OnModuleInit,
} from '@nestjs/common';

import Redis from 'ioredis';

@Injectable()
export class RedisService
  implements OnModuleInit, OnModuleDestroy
{
  private readonly redis: Redis;

  constructor() {
    this.redis = new Redis({
      host: process.env.REDIS_HOST ?? '127.0.0.1',
      port: Number(
        process.env.REDIS_PORT ?? 6379,
      ),
      password:
        process.env.REDIS_PASSWORD || undefined,
    });
  }

  async onModuleInit() {
    await this.redis.ping();
  }

  async onModuleDestroy() {
    await this.redis.quit();
  }

  async increment(
    key: string,
  ): Promise<number> {
    return this.redis.incr(key);
  }

  async decrement(
    key: string,
  ): Promise<number> {
    return this.redis.decr(key);
  }

  async expire(
    key: string,
    seconds: number,
  ): Promise<number> {
    return this.redis.expire(
      key,
      seconds,
    );
  }

  async get(
    key: string,
  ): Promise<string | null> {
    return this.redis.get(key);
  }

  async set(
    key: string,
    value: string,
    ttlSeconds?: number,
  ) {
    if (ttlSeconds) {
      return this.redis.set(
        key,
        value,
        'EX',
        ttlSeconds,
      );
    }

    return this.redis.set(
      key,
      value,
    );
  }

  async delete(
    key: string,
  ): Promise<number> {
    return this.redis.del(key);
  }
}