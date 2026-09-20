import { z } from 'zod';

export const ForgetPasswordSchema = z.object({
  //email must be an email with known domains
  email: z.email({ message: 'Please enter a valid email address' }).refine(
    (email) => {
      const knownDomains = ['gmail.com', 'yahoo.com', 'hotmail.com', 'outlook.com'];

      const domain = email.split('@')[1]?.toLowerCase();

      return knownDomains.includes(domain);
    },
    {
      message: 'Email domain is not supported',
    },
  ),
});

export type ForgetPasswordDto = z.infer<typeof ForgetPasswordSchema>;
