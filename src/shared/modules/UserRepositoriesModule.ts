import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import {
  Admin,
  AdminRepository,
  Customer,
  CustomerRepository,
  User,
  GuestSession,
  GuestSessionRepository,
  UserRepository,
} from '@models/index';

@Module({
  imports: [TypeOrmModule.forFeature([User, Admin, Customer, GuestSession])],
  controllers: [],
  providers: [AdminRepository, CustomerRepository, UserRepository, GuestSessionRepository],
  exports: [AdminRepository, CustomerRepository, UserRepository, GuestSessionRepository],
})
export class UserRepositoriesModule  {}