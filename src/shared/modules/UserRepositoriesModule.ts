import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import {
  Admin,
  AdminRepository,
  Customer,
  CustomerRepository,
  User,
  UserRepository,
} from '@models/index';

@Module({
  imports: [TypeOrmModule.forFeature([User, Admin, Customer])],
  controllers: [],
  providers: [AdminRepository, CustomerRepository, UserRepository],
  exports: [AdminRepository, CustomerRepository, UserRepository],
})
export class UserRepositoriesModule  {}