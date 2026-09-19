import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { environmentVariablesValidationSchema } from './validation';
import { cloudinaryConfig, databaseConfig, jwtConfig, mailerConfig, redisConfig } from './configurations';

@Module({
  imports: [
    ConfigModule.forRoot({
      envFilePath: '.env',
      load: [cloudinaryConfig, mailerConfig, jwtConfig, redisConfig, databaseConfig],
      isGlobal: true,
      validationSchema: environmentVariablesValidationSchema,
    }),
  ],
})
export class AppConfigModule {}
