// import { User } from '@common/decorators';
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Admin, AdminRepository, Customer, CustomerRepository, GuestSession, GuestSessionRepository,User, UserRepository } from '../../database/models';


@Module({
  imports: [TypeOrmModule.forFeature([User, Admin, Customer, GuestSession])],
  controllers: [],
  providers: [AdminRepository, CustomerRepository, UserRepository, GuestSessionRepository],
  exports: [AdminRepository, CustomerRepository, UserRepository, GuestSessionRepository],
})
export class UserRepositoriesModule  {}