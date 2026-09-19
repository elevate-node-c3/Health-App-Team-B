import { InjectRepository } from '@nestjs/typeorm';
import { Injectable } from '@nestjs/common';
import { Repository } from 'typeorm';
import { BaseRepository } from '@shared/repositories';
import { Clinic } from './clinic.entity';

@Injectable()
export class ClinicsRepository extends BaseRepository<Clinic> {
  constructor(@InjectRepository(Clinic) private readonly clinicRepo: Repository<Clinic>) {
    super(clinicRepo);
  }
}
