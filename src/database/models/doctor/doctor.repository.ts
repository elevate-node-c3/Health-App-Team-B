import { InjectRepository } from '@nestjs/typeorm';
import { BadRequestException, Injectable } from '@nestjs/common';
import { Repository } from 'typeorm';
import { AbstractRepository } from '../abstract.repository';
import { Doctor } from './doctor.entity';
import { FilterDoctorDTO } from '@modules/doctor/dto/filter-doctor.dto';

@Injectable()
export class DoctorRepository extends AbstractRepository<Doctor> {
  constructor(
    @InjectRepository(Doctor) private readonly doctorRepo: Repository<Doctor>,
  ) {
    super(doctorRepo);
  }

  async findFiltered(
    dto: FilterDoctorDTO,
  ): Promise<[Doctor[], number]> {
    const qb = this.doctorRepo
      .createQueryBuilder('doctor')
      .distinct(true)
      .leftJoin(
        'doctor_clinics',
        'dc',
        'dc."doctor_id" = doctor.id AND dc."isActive" = true',
      )
      .leftJoin(
        'clinics',
        'clinic',
        'clinic.id = dc."clinic_id" AND clinic."isActive" = true',
      );

    // Specialization
    if (dto.specialization) {
      qb.andWhere('doctor.subspecialties = :specialization', {
        specialization: dto.specialization,
      });
    }

    // Doctor title
    if (dto.title) {
      qb.andWhere('doctor.title = :title', {
        title: dto.title,
      });
    }

    // Clinic place type
    if (dto.placeType) {
      qb.andWhere('clinic."placeType" = :placeType', {
        placeType: dto.placeType,
      });
    }

    // Gender
    if (dto.gender && dto.gender.length > 0) {
      qb.andWhere('doctor.gender IN (:...genders)', {
        genders: dto.gender,
      });
    }

    // Minimum rating
    if (dto.minRating !== undefined) {
      qb.andWhere('doctor."ratingAvg" >= :minRating', {
        minRating: dto.minRating,
      });
    }

    // Minimum price
    if (dto.minPrice !== undefined) {
      qb.andWhere('dc.fee >= :minPrice', {
        minPrice: dto.minPrice,
      });
    }

    // Maximum price
    if (dto.maxPrice !== undefined) {
      qb.andWhere('dc.fee <= :maxPrice', {
        maxPrice: dto.maxPrice,
      });
    }

    // Location
    if (dto.governorate && dto.city) {
      qb.andWhere(
        `EXISTS (
          SELECT 1
          FROM jsonb_array_elements(clinic."clinicLocations") AS location
          WHERE location->>'governorate' = :governorate
            AND location->>'city' = :city
        )`,
        {
          governorate: dto.governorate,
          city: dto.city,
        },
      );
    } else if (dto.governorate) {
      qb.andWhere(
        `EXISTS (
          SELECT 1
          FROM jsonb_array_elements(clinic."clinicLocations") AS location
          WHERE location->>'governorate' = :governorate
        )`,
        {
          governorate: dto.governorate,
        },
      );
    } else if (dto.city) {
      qb.andWhere(
        `EXISTS (
          SELECT 1
          FROM jsonb_array_elements(clinic."clinicLocations") AS location
          WHERE location->>'city' = :city
        )`,
        {
          city: dto.city,
        },
      );
    }

    // Pagination
    const page = dto.page ?? 1;
    const limit = dto.limit ?? 10;

    qb
      .skip((page - 1) * limit)
      .take(limit);

    return qb.getManyAndCount();
  }
}