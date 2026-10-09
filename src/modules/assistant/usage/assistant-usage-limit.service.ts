import {
  Injectable,
} from '@nestjs/common';

import {
  RedisService,
} from '@common/redis/redis.service';

@Injectable()
export class AssistantUsageLimitService {
  private readonly patientDailyLimit = 50;

  private readonly guestDailyLimit = 10;

  constructor(
    private readonly redisService:
      RedisService,
  ) {}

  async consumeDailyMessage(
    actorType: 'PATIENT' | 'GUEST',
    userId: string | null,
    deviceId: string,
  ): Promise<{
    allowed: boolean;
    count: number;
    limit: number;
  }> {
    const limit =
      actorType === 'PATIENT'
        ? this.patientDailyLimit
        : this.guestDailyLimit;

    const today =
      this.getTodayKey();

    const identity =
      actorType === 'PATIENT'
        ? `user:${userId}`
        : `device:${deviceId}`;

    const key =
      `assistant:daily:${identity}:${today}`;

    const count =
      await this.redisService.increment(
        key,
      );

    if (count === 1) {
      await this.redisService.expire(
        key,
        60 * 60 * 24 + 60,
      );
    }

    if (count > limit) {
      await this.redisService.decrement(
        key,
      );

      return {
        allowed: false,
        count: limit,
        limit,
      };
    }

    return {
      allowed: true,
      count,
      limit,
    };
  }

  private getTodayKey(): string {
    return new Date()
      .toISOString()
      .slice(0, 10);
  }
}