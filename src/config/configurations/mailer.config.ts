import { registerAs } from '@nestjs/config';

export default registerAs('mail', () => ({
  username: process.env.EMAIL_USER,
  password: process.env.EMAIL_PASSWORD,
}));
