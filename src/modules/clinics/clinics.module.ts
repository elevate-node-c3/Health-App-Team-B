import { Module } from '@nestjs/common';
import { ClinicsService } from './clinics.service';
import { ClinicsController } from './clinics.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Clinic } from './clinic.entity';
import { Article } from '@database/models/article/article.entity';
import { ArticleService } from './article.service';
import { DoctorClinic } from '@database/models/doctorClinic/doctoClinic.entity';
import { ArticleRepository } from '@database/models/article/article.repository';

@Module({
  imports: [TypeOrmModule.forFeature([Clinic, DoctorClinic, Article])],
  controllers: [ClinicsController],
  providers: [ClinicsService, ArticleService, ArticleRepository],
  exports: [ClinicsService, ArticleService],
})
export class ClinicsModule {}
