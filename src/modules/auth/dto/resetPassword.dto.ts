import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';

export const resetPasswordSchema = z
  .object({
    email: z.email(),

    otp: z.string().length(4),

    newPassword: z.string().min(6),

    confirmPassword: z.string().min(6),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  });

export class ResetPasswordDTO extends createZodDto(resetPasswordSchema) {}

