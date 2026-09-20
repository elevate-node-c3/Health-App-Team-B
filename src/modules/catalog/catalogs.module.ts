import { Article } from '@database/models/article/article.entity';
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CatalogController } from './catalogs.controller';
import { CatalogService } from './catalogs.service';
import { HomeService } from './home.service';
import { DoctorsModule } from '@modules/doctors';
import { ClinicsModule } from '@modules/clinics/clinics.module';
import { UsersModule } from '@modules/users';

@Module({
  imports: [TypeOrmModule.forFeature([Article]), DoctorsModule, ClinicsModule, UsersModule],
  controllers: [CatalogController],
  providers: [CatalogService, HomeService],
  exports: [],
})
export class CatalogsModule {}
