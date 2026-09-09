import { OTPpurpose } from '@common/constant/otp.constant';
import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';

export const SendOTPSchema = z.object({
  email: z.email(),
  purpose: z.enum(OTPpurpose),
});

export class SendOtpDTO extends createZodDto(SendOTPSchema) {}