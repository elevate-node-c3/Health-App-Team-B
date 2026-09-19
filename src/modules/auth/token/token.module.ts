import { Module } from '@nestjs/common';
import { TokenService } from './token.service';
import { JwtModule } from '@nestjs/jwt';
import { TypeOrmModule } from '@nestjs/typeorm';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { RefreshToken } from './refresh-token.entity';
import { RefreshTokenRepository } from './refresh-token.repository';

@Module({
  imports: [JwtModule.register({ global: true }), TypeOrmModule.forFeature([RefreshToken])],
  providers: [TokenService, RefreshTokenRepository, EventEmitter2],
  exports: [TokenService],
})
export class TokenModule {}
