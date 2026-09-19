import { z } from 'zod';

export const VerifyEmailSchema = z.object({
  email: z.email({
    message: 'Please enter a valid email address',
  }),

  otp: z.string({
    message: 'OTP is required',
  }),
});

export type VerifyEmailDto = z.infer<typeof VerifyEmailSchema>;
