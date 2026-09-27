import { Module } from '@nestjs/common';
import { DatabaseModule } from './database';
import { RedisModule } from '@shared/modules/redis.module';

@Module({
  imports: [DatabaseModule, RedisModule],
})
export class InfrastructureModule {}
