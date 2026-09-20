import { FeaturesModule } from '@modules/features.module';
import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { AppConfigModule } from './config';
import { CoreModule } from './core';
<<<<<<< HEAD
import { InfrastructureModule } from './infrastructure';
=======
import { ClientsModule , Transport} from '@nestjs/microservices';

>>>>>>> feature/favorites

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
<<<<<<< HEAD
  providers: [AppService ],
=======
  providers: [
    AppService,
    {
      provide: APP_PIPE,
      useClass: ZodValidationPipe,
    },
  ],
>>>>>>> feature/favorites
})
export class AppModule {}