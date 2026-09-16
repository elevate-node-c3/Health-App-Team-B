import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { AuthFactoryService } from './factory';
import { TokenModule } from '@modules/token/token.module';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { Customer, CustomerRepository, GuestSession, GuestSessionRepository, User, UserRepository } from '@database/models';

@Module({
  imports: [
    TokenModule,
    TypeOrmModule.forFeature([User, Customer, GuestSession]),
  ],
  controllers: [AuthController],
  providers: [
    AuthService,
    AuthFactoryService,
    EventEmitter2,
    UserRepository,
    CustomerRepository,
    GuestSessionRepository,
  ],
  exports: [AuthService, UserRepository],
})
export class AuthModule {}