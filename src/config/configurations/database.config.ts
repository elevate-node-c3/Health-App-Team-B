import { registerAs } from '@nestjs/config';

export default registerAs('database', () => ({
  port: process.env.DB_PORT || 5432,
  password: process.env.DB_PASSWORD,
  url: process.env.DB_URL,
}));
