import { InjectRepository } from '@nestjs/typeorm';
import { Injectable } from '@nestjs/common';
import { Repository } from 'typeorm';
import { AbstractRepository } from '../abstract.repository';
import { Clinic } from './clinic.entity';

@Injectable()
export class ClinicRepository extends AbstractRepository<Clinic> {
  constructor(@InjectRepository(Clinic) private readonly clinicRepo: Repository<Clinic>) {
    super(clinicRepo);
  }
  
}