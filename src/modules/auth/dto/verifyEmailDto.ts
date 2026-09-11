import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';

export const VerifyEmailSchema = z.object({
  email: z.email({
    message: 'Please enter a valid email address',
  }),

  otp: z.string({
    message: 'OTP is required',
  }),
});

export class VerifyEmailDTO extends createZodDto(VerifyEmailSchema) {}