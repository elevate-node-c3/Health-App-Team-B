import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';

export const FilterDoctorSchema = z.object({
  specialtyId: z.string().optional(),
  cityId: z.string().optional(),

  minPrice: z.coerce.number().nonnegative().optional(),
  maxPrice: z.coerce.number().nonnegative().optional(),

  page: z.coerce.number().int().positive().optional(),
  limit: z.coerce.number().int().positive().optional(),
});

export class FilterDoctorDTO extends createZodDto(FilterDoctorSchema) {}