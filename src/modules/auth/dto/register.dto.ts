import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';

export const RegisterSchema = z.object({
  userName: z.string().min(2).max(20),
  email: z.email(),
  password: z.string().min(6),
  dob: z.coerce.date(),
});

export class RegisterDTO extends createZodDto(RegisterSchema) {}