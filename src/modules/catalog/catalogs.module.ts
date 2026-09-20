import { Article } from '@database/models/article/article.entity';
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CatalogController } from './catalogs.controller';
import { CatalogService } from './catalogs.service';
import { HomeService } from './home/home.service';
import { DoctorsModule } from '@modules/doctors';
import { ClinicsModule } from '@modules/clinics/clinics.module';

@Module({
  imports: [TypeOrmModule.forFeature([Article]), DoctorsModule, ClinicsModule],
  controllers: [CatalogController],
  providers: [CatalogService, HomeService,],
  exports: [],
})
export class CatalogsModule {}
