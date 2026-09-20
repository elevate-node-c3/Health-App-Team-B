import { Module } from '@nestjs/common';
import { CustomerService } from './customer.service';
import { CustomerController } from './customer.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Customer } from './customer.entity';
import { CustomerRepository } from './customer.repository';
import { TokenModule } from '@modules/auth/token';
import { UsersModule } from '@modules/users';
import { Favorite } from '@database';
import { FavoriteService } from './favorite.service';
import { FavoriteRepository } from '@database/models/favorits/Favorite.repository';

@Module({
  imports: [TypeOrmModule.forFeature([Customer, Favorite]), TokenModule, UsersModule],
  controllers: [CustomerController],
  providers: [CustomerService, CustomerRepository, FavoriteService, FavoriteRepository],
  exports: [CustomerService],
})
export class CustomerModule {}
