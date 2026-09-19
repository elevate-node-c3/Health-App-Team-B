import { InjectRepository } from '@nestjs/typeorm';
import { Injectable } from '@nestjs/common';
import { Repository } from 'typeorm';
import { BaseRepository } from '@shared/repositories';
import { Admin } from './admin.entity';

@Injectable()
export class AdminRepository extends BaseRepository<Admin> {
  constructor(@InjectRepository(Admin) adminRepo: Repository<Admin>) {
    super(adminRepo);
  }
}
