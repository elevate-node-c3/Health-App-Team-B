import { InjectRepository } from '@nestjs/typeorm';
import { Injectable } from '@nestjs/common';
import { Repository } from 'typeorm';
import { AbstractRepository } from '../abstract.repository';
import { Customer } from './customer.entity';

@Injectable()
export class CustomerRepository extends AbstractRepository<Customer> {
  constructor(
    @InjectRepository(Customer) customerRepo: Repository<Customer>,
  ) {
    super(customerRepo);
  }
}