import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';


export const ForgetPasswordSchema = z.object({
  email: z.email(),
});

export class ForgetPasswordDTO extends createZodDto(ForgetPasswordSchema) {}