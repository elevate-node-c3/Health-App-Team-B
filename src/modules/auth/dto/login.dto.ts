import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';

export const LoginSchema = z.object({
  email: z.email(),
  password: z.string().min(1).min(6),
});

export class LoginDTO extends createZodDto(LoginSchema) {}