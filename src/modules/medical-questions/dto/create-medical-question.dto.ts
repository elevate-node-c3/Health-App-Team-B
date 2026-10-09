import z from 'zod';
import { UserGender } from '@common/enums';

export const CreateMedicalQuestionSchema = z.object({
  concern: z
    .string({
      message: 'Concern is required',
    })
    .min(1, {
      message: 'Concern is required',
    })
    .max(50, {
      message: 'Concern must not exceed 50 characters',
    }),

  symptoms: z
    .string({
      message: 'Symptoms are required',
    })
    .min(1, {
      message: 'Symptoms are required',
    })
    .max(250, {
      message: 'Symptoms must not exceed 250 characters',
    }),

  gender: z.enum(UserGender, {
    message: 'Gender is required',
  }),

  age: z
    .number({
      message: 'Age is required',
    })
    .int({
      message: 'Age must be a whole number',
    })
    .min(1, {
      message: 'Age must be a valid human age',
    })
    .max(120, {
      message: 'Age must be a valid human age',
    }),
});

export type CreateMedicalQuestionDto = z.infer<
  typeof CreateMedicalQuestionSchema
>;