import { DoctorSpecialization, DoctorTitle, PlaceType, UserGender } from '@common/enums';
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

    gender: z.enum(UserGender).optional(),

    page: z.coerce.number().int().positive().optional(),

    limit: z.coerce.number().int().positive().optional(),
  })
  .refine((data) => data.minPrice === undefined || data.maxPrice === undefined || data.minPrice <= data.maxPrice, {
    path: ['maxPrice'],
    message: 'maxPrice must be greater than or equal to minPrice',
  });

export type FilterDoctorDto = z.infer<typeof FilterDoctorSchema>;
