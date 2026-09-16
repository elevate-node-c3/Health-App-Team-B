import { Module } from '@nestjs/common';
import { TokenService } from './token.service';
import { JwtModule } from '@nestjs/jwt';
import { TypeOrmModule } from '@nestjs/typeorm';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { RefreshToken, RefreshTokenRepository } from '@database/models';

@Module({
  imports: [JwtModule.register({}), TypeOrmModule.forFeature([RefreshToken])], //
  providers: [TokenService, RefreshTokenRepository, EventEmitter2],
  exports: [TokenService], // only the service is public API
})
export class TokenModule {}
