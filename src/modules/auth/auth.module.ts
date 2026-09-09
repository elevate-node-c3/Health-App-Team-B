import { Module } from '@nestjs/common';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { UserRepositoriesModule } from '@shared/index';
import { AuthFactoryService } from './factory';
import { TokenModule } from '@modules/token/token.module';
import { GuestSessionRepository } from '@models/index';
import { EventEmitter2 } from '@nestjs/event-emitter';

@Module({
  imports: [UserRepositoriesModule, TokenModule],
  controllers: [AuthController],
  providers: [AuthService, AuthFactoryService, EventEmitter2],
  exports: [AuthService],
})
export class AuthModule {}