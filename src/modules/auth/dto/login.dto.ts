import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';

export const LoginSchema = z.object({
  identifier: z.string({ message: 'Email or phone number is required' }).min(1),

  guestId: z.uuid({ message: 'Guest ID must be a valid UUID' }).optional(),
  
  password: z
    .string({ message: 'Password is required' })
});

export class LoginDTO extends createZodDto(LoginSchema) {}