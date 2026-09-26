import { Module } from '@nestjs/common';
import { FavoriteService } from './favorite.service';
import { FavoriteController } from './favorite.controller';
import { DoctorsModule } from '@modules/doctors/doctors.module';
import { Favorite } from '@database';
import { TypeOrmModule } from '@nestjs/typeorm';
import { DoctorsRepository } from '@modules/doctors/doctors.repository';

@Module({
  imports: [DoctorsModule, TypeOrmModule.forFeature([Favorite])],
  controllers: [FavoriteController],
  providers: [FavoriteService, DoctorsRepository],
})
export class FavoriteModule {}
