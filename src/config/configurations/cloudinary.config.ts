import { registerAs } from '@nestjs/config';

export default registerAs('cloudinary', () => ({
  apiKey: process.env.API_KEY,
  apiSecret: process.env.API_SECRET,
  cloudName: process.env.CLOUD_NAME,
}));
