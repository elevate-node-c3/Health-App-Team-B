import { GuestSession, GuestSessionRepository } from '@database/models';
import { Module } from '@nestjs/common';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { TokenModule } from './token/token.module';
import { UsersModule } from '@modules/users';

@Module({
  imports: [TokenModule, TypeOrmModule.forFeature([GuestSession]), UsersModule],
  controllers: [AuthController],
  providers: [AuthService, EventEmitter2, GuestSessionRepository],
})
export class AuthModule {}
