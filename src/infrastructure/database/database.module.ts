import { ConfigNames } from '@config';
import { Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';

@Module({
  imports: [
    TypeOrmModule.forRootAsync({
      inject: [ConfigService], // Tells NestJS to inject the ConfigService into the factory function
      useFactory: (configService: ConfigService) => ({
        type: 'postgres',
        url: configService.getOrThrow<string>(ConfigNames.DATABASE_URL),
        autoLoadEntities: true, // Automatically include the entities that are registered through my NestJS modules.
        synchronize: true, // Automatically synchronize the database schema with the entities. This is useful during development, but should be disabled in production.
      }),
    }),
  ],
})
export class DatabaseModule {}
