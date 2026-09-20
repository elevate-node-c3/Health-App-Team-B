import { z } from 'zod';

export const environmentVariablesValidationSchema = z.object({
  PORT: z.coerce.number().default(3000),

  DB_PORT: z.coerce.number().default(5432),
  DB_URL: z.string().nonempty({ message: 'DB_URL is required' }),

  API_KEY: z.string().nonempty({ message: 'API_KEY is required' }),
  API_SECRET: z.string().nonempty({ message: 'API_SECRET is required' }),
  CLOUD_NAME: z.string().nonempty({ message: 'CLOUD_NAME is required' }),

  EMAIL_USER: z.string().nonempty({ message: 'EMAIL_USER is required' }),
  EMAIL_PASSWORD: z.string().nonempty({ message: 'EMAIL_PASSWORD is required' }),

  JWT_SECRET: z.string().nonempty({ message: 'JWT_SECRET is required' }),

  REDIS_HOST: z.string().nonempty({ message: 'REDIS_HOST is required' }),
  REDIS_PORT: z.coerce.number().default(6379),
});
