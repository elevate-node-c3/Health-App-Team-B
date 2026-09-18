import { InjectRepository } from '@nestjs/typeorm';
import { Injectable } from '@nestjs/common';
import {
  Between,
  FindOptionsWhere,
  In,
  LessThanOrEqual,
  MoreThanOrEqual,
  Raw,
  Repository,
} from 'typeorm';
import { AbstractRepository } from '../abstract.repository';
import { Doctor } from './doctor.entity';
import { FilterDoctorDTO } from '@modules/doctor/dto/filter-doctor.dto';
import { DoctorClinic } from '../doctorClinic/doctoClinic.entity';

@Injectable()
export class DoctorRepository extends AbstractRepository<Doctor> {
  constructor(
    @InjectRepository(Doctor) private readonly doctorRepo: Repository<Doctor>,
  ) {
    super(doctorRepo);
  }

  async findFiltered(dto: FilterDoctorDTO): Promise<[Doctor[], number]> {
    const page = dto.page ?? 1;
    const limit = dto.limit ?? 10;

    const where: FindOptionsWhere<Doctor> = {
      // undefined values are ignored by TypeORM
      subspecialties: dto.specialization, // see note 3
      title: dto.title,
      gender: dto.gender?.length ? In(dto.gender) : undefined,
      ratingAvg: dto.minRating !== undefined ? MoreThanOrEqual(dto.minRating) : undefined,
      doctorClinics: this.buildClinicFilter(dto),
    };

    return this.doctorRepo.findAndCount({
      where,
      order: { ratingAvg: 'DESC', id: 'ASC' },
      skip: (page - 1) * limit,
      take: limit,
    });
  }

  private buildClinicFilter(
    dto: FilterDoctorDTO,
  ): FindOptionsWhere<DoctorClinic> | undefined {
    const hasClinicFilter =
      dto.placeType ||
      dto.governorate ||
      dto.city ||
      dto.minPrice !== undefined ||
      dto.maxPrice !== undefined;

    // No clinic-related filter: don't touch the join, so doctors
    // without active clinics still show up (same as your left join)
    if (!hasClinicFilter) return undefined;

    return {
      isActive: true,
      fee: this.range(dto.minPrice, dto.maxPrice),
      clinic: {
        isActive: true,
        placeType: dto.placeType,
        clinicLocations: this.locationFilter(dto),
      },
    };
  }

  private range(min?: number, max?: number) {
    if (min !== undefined && max !== undefined) return Between(min, max);
    if (min !== undefined) return MoreThanOrEqual(min);
    if (max !== undefined) return LessThanOrEqual(max);
    return undefined;
  }

  private locationFilter({ governorate, city }: FilterDoctorDTO) {
    if (!governorate && !city) return undefined;

    const location = {
      ...(governorate && { governorate }),
      ...(city && { city }),
    };

    return Raw((alias) => `${alias} @> CAST(:location AS jsonb)`, {
      location: JSON.stringify([location]),
    });
  }
}