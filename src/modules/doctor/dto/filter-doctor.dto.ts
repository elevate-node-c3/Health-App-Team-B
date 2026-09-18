import { Gender, DoctorTitle, PlaceType } from '@common/constant';
import { DoctorSpecialization } from '@common/constant/doctor-specialization.enum';

import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';

export const FilterDoctorSchema = z
  .object({
    specialization: z.enum(DoctorSpecialization).optional(),

    title: z.enum(DoctorTitle).optional(),

    placeType: z.enum(PlaceType).optional(),

    minPrice: z.coerce.number().nonnegative().optional(),

    maxPrice: z.coerce.number().nonnegative().optional(),

    minRating: z.coerce.number().min(0).max(5).optional(),

    governorate: z.string().min(1).optional(),

    city: z.string().min(1).optional(),

    gender: z.array(z.enum(Gender)).optional(),

    page: z.coerce.number().int().positive().optional(),

    limit: z.coerce.number().int().positive().optional(),
  })
  .refine(
    (data) =>
      data.minPrice === undefined ||
      data.maxPrice === undefined ||
      data.minPrice <= data.maxPrice,
    {
      path: ['maxPrice'],
      message: 'maxPrice must be greater than or equal to minPrice',
    },
  );

export class FilterDoctorDTO extends createZodDto(FilterDoctorSchema) {}