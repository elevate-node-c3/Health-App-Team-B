import { InjectRepository } from '@nestjs/typeorm';
import { Injectable } from '@nestjs/common';
import { Repository } from 'typeorm';
import { AbstractRepository } from '../abstract.repository';
import { Admin } from './admin.entity';

@Injectable()
export class AdminRepository extends AbstractRepository<Admin> {
  constructor(@InjectRepository(Admin) adminRepo: Repository<Admin>) {
    super(adminRepo);
  }
  
}