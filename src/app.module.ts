import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import devConfig from './config/env/dev.config';
import { AuthModule } from './modules/auth/auth.module';
import { CustomerModule } from './modules/customer/customer.module';
import { CommonModule } from '@shared/modules';
import { ZodValidationPipe } from 'nestjs-zod';
import { APP_PIPE } from '@nestjs/core';
import { RedisModule } from '@shared/modules/redis.module';

@Module({
  imports: [
    RedisModule,
    ConfigModule.forRoot({
      load: [devConfig],
      isGlobal: true,
    }),
    TypeOrmModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => ({
        type: 'postgres',
        url: configService.get('db').url,
        entities: [__dirname + '/**/*.entity{.ts,.js}'],
        synchronize: true, // development only — auto-creates tables from entities, turn off in production
        autoLoadEntities: true,
      }),
    }),
    CommonModule,
    AuthModule,
    CustomerModule,
  ],
  controllers: [AppController],
  providers: [
    AppService,
    { provide: APP_PIPE, useClass: ZodValidationPipe },
  ],
})
export class AppModule {}