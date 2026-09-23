import { Module } from '@nestjs/common';
import { CustomerService } from './customer.service';
import { CustomerController } from './customer.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Customer } from './customer.entity';
import { CustomerRepository } from './customer.repository';
import { TokenModule } from '@modules/auth/token';
import { UsersModule } from '@modules/users';
import { Favorite, RecentSearch } from '@database';
import { FavoriteService } from './favorite.service';
import { FavoriteRepository } from '@database/models/favorits/Favorite.repository';
import { RecentSearchRepository } from '@database/models/recentSearch/recent-search.repository';

@Module({
  imports: [TypeOrmModule.forFeature([Customer, Favorite, RecentSearch]), TokenModule, UsersModule],
  controllers: [CustomerController],
  providers: [CustomerService, CustomerRepository, FavoriteService, FavoriteRepository, RecentSearchRepository],
  exports: [CustomerService],
})
export class CustomerModule {}
