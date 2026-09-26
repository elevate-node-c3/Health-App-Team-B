import { RecentSearch } from '@database';
import { RecentSearchRepository } from '@database/models/recentSearch/recent-search.repository';
import { TokenModule } from '@modules/auth/token';
import { UsersModule } from '@modules/users';
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CustomerController } from './customer.controller';
import { Customer } from './customer.entity';
import { CustomerRepository } from './customer.repository';
import { CustomerService } from './customer.service';

@Module({
  imports: [TypeOrmModule.forFeature([Customer, RecentSearch]), TokenModule, UsersModule],
  controllers: [CustomerController],
  providers: [CustomerService, CustomerRepository, RecentSearchRepository],
  exports: [CustomerService],
})
export class CustomerModule {}
