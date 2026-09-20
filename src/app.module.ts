import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { APP_PIPE } from '@nestjs/core';
import { FeaturesModule } from '@modules/features.module';
import { ZodValidationPipe } from 'nestjs-zod';
import { AppConfigModule } from './config';
import { InfrastructureModule } from './infrastructure';
import { CoreModule } from './core';
import { ClientsModule , Transport} from '@nestjs/microservices';


@Module({
  imports: [
    ClientsModule.register([
      {
        name:'FAVORITES-SERVICE',
        transport:Transport.RMQ,
        options:{
          urls:["amqp://localhost:5672"],
          queue:"favorites-queue"
        }
      }
    ]),
    InfrastructureModule,
    CoreModule,
    FeaturesModule,
    AppConfigModule,
  ],
  controllers: [AppController],
  providers: [
    AppService,
    {
      provide: APP_PIPE,
      useClass: ZodValidationPipe,
    },
  ],
})
export class AppModule {}