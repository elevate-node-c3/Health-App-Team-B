import { InjectRepository } from '@nestjs/typeorm';
import { Injectable } from '@nestjs/common';
import { Repository } from 'typeorm';
import { AbstractRepository } from '../abstract.repository';
import { Doctor } from './doctor.entity';

@Injectable()
export class DoctorRepository extends AbstractRepository<Doctor> {
  constructor(
    @InjectRepository(Doctor) doctorRepo: Repository<Doctor>,
  ) {
    super(doctorRepo);
  }
}