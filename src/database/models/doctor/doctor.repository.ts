import { InjectRepository } from '@nestjs/typeorm';
import { Injectable } from '@nestjs/common';
import { Repository } from 'typeorm';
import { AbstractRepository } from '../abstract.repository';
import { Doctor } from './doctor.entity';
import { FilterDoctorDTO } from '@modules/doctor/dto/filter-doctor.dto';

@Injectable()
export class DoctorRepository extends AbstractRepository<Doctor> {
  constructor(
    @InjectRepository(Doctor) doctorRepo: Repository<Doctor>,
  ) {
    super(doctorRepo);
  }

  async findFiltered(dto: FilterDoctorDTO): Promise<[Doctor[], number]>{
    const query = this.repository.createQueryBuilder('doctor');
    
    const page = dto.page ?? 1;
    const limit = dto.limit ?? 10;

    query.skip((page - 1) * limit).take(limit);

    return query.getManyAndCount();
  }


}