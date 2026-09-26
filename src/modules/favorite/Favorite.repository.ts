import { Injectable } from '@nestjs/common';
import { Favorite } from './favorite.entity';
import { In, Repository } from 'typeorm';
import { InjectRepository } from '@nestjs/typeorm';
import { BaseRepository } from '@common';

@Injectable()
export class FavoriteRepository extends BaseRepository<Favorite> {
  constructor(@InjectRepository(Favorite) favoriteRepo: Repository<Favorite>) {
    super(favoriteRepo);
  }

  async getByUserAndDoctors(
    userId: string,
    doctorIds: string[],
  ): Promise<Favorite[]> {
    if (!doctorIds.length) {
      return [];
    }

    return this.findMany({
      userId,
      doctorId: In(doctorIds),
    });
  }
}
