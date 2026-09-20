import { InjectRepository } from '@nestjs/typeorm';
import { Injectable } from '@nestjs/common';
import { Repository } from 'typeorm';
import { Customer } from './customer.entity';
import { BaseRepository } from '@shared/repositories';

@Injectable()
export class CustomerRepository extends BaseRepository<Customer> {
  constructor(@InjectRepository(Customer) customerRepo: Repository<Customer>) {
    super(customerRepo);
  }
}
