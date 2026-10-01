import { Favorite } from '@database';
import { DoctorsModule } from '@modules/doctors/doctors.module';
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { FavoriteController } from './favorite.controller';
import { FavoriteRepository } from './Favorite.repository';
import { FavoriteService } from './favorite.service';
import { MessagingModule } from '../../infrastructure/messaging/messaging.module';
import { UsersModule } from '@modules/users';

@Module({
  imports: [DoctorsModule, UsersModule,MessagingModule, TypeOrmModule.forFeature([Favorite])],
  controllers: [FavoriteController],
  providers: [FavoriteService, FavoriteRepository],
})
export class FavoriteModule {}