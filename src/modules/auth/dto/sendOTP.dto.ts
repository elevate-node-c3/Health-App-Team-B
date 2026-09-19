import { OtpPurpose } from '@common/enums';
import { z } from 'zod';

export const SendOTPSchema = z.object({
  email: z.email(),
  purpose: z.enum(OtpPurpose),
});

export type SendOtpDto = z.infer<typeof SendOTPSchema>;
