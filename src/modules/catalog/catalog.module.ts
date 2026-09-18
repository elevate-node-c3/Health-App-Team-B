import { Appointment, Clinic, Doctor, DoctorClinic, Favorite, Specialty } from '@database/models';
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CatalogController } from './catalog.controller';
import { CatalogService } from './catalog.service';
import { HomeService } from './home/home.service';
import { FavoriteRepository } from '@database/models/favorits/Favorite.repository';
import { UserRepositoriesModule } from '@shared/modules/UserRepositoriesModule';
import { AppointmentRepository } from '@database/models/appointment/appointment.repository';
import { ArticleRepository } from '@database/models/article/article.repository';
import { Article } from '@database/models/article/article.entity';


@Module({
  imports: [
    
    TypeOrmModule.forFeature([
      Doctor,
      DoctorClinic,
      Clinic,
      Specialty,
      Favorite,
      Appointment,
      Article
    ]),
    UserRepositoriesModule
  ],

  controllers: [CatalogController],

  providers: [
    FavoriteRepository,
    CatalogService,
    HomeService,
    AppointmentRepository,
    ArticleRepository
    
  ],
})
export class CatalogModule {}