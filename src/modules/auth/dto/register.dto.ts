import { Gender } from '@common/constant/gender.constant';
import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';

export const RegisterSchema = z
  .object({
    userName: z
      .string({ message: 'Username is required' })
      .min(2, 'Username must be at least 2 characters long')
      .max(20, 'Username must be at most 20 characters long'),
     
  //email must be an email with known domains
   email: z
  .email({ message: 'Please enter a valid email address' })
  .refine(
    (email) => {
      const knownDomains = [
        'gmail.com',
        'yahoo.com',
        'hotmail.com',
        'outlook.com',
      ];

      const domain = email.split('@')[1]?.toLowerCase();

      return knownDomains.includes(domain);
    },
    {
      message: 'Email domain is not supported',
    },
  ),

    password: z
      .string({ message: 'Password is required' })
      .min(6, 'Password must be at least 6 characters long'),

    confirmPassword: z
      .string({ message: 'Confirm password is required' })
      .min(6, 'Confirm password must be at least 6 characters long'),

     dob: z.iso.date({
      message: 'Please enter a valid date of birth',
     }),
     
    number: z
      .string({ message: 'Phone number is required' })
      .regex(/^(010|011|012|015)\d{8}$/, {
        message: 'Phone number must be 11 digits and start with 010, 011, 012, or 015',
      }),

    gender: z.preprocess(
      (val) => (typeof val === 'string' ? val.toLowerCase() : val),
      z.enum(Gender, { message: 'Gender must be either male or female' }),
    ),

    guestId: z.uuid({ message: 'Guest ID must be a valid UUID' }).optional(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  });

export class RegisterDTO extends createZodDto(RegisterSchema) {}