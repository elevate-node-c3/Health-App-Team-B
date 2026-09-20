import { FavoriteRepository } from '@database/models/favorits/Favorite.repository';
import { Injectable } from '@nestjs/common';

@Injectable()
export class FavoriteService {
  constructor(
    private readonly favoriteRepository: FavoriteRepository,
  ){}

    async addFavoritesToDoctors(doctors: any[], userId: string) {
      if (!doctors.length) {
        return doctors;
      }

      const doctorIds = doctors.map((doctor) => doctor.id);

      const favorites = await this.favoriteRepository.getByUserAndDoctors(
        userId,
        doctorIds,
      );

      const favoriteDoctorIds = new Set(
        favorites.map((favorite) => favorite.doctorId),
      );

      return doctors.map((doctor) => ({
        ...doctor,
        isFavorited: favoriteDoctorIds.has(doctor.id),
      }));
      
  }
}
