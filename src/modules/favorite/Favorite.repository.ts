import { Injectable } from '@nestjs/common';
import { Favorite } from './favorite.entity';
import { In, Repository } from 'typeorm';
import { InjectRepository } from '@nestjs/typeorm';
import { BaseRepository } from '@common';

@Injectable()
export class FavoriteRepository extends BaseRepository<Favorite> {
  constructor(@InjectRepository(Favorite) private readonly favoriteRepo: Repository<Favorite>) {
    super(favoriteRepo);
  }

  async delete (id: string): Promise<void> {
    await this.favoriteRepo.delete(id);
  }

    async deleteByUserAndDoctor(userId: string, doctorId: string): Promise<boolean> {
    const result = await this.favoriteRepo.delete({ userId, doctorId });
    return (result.affected ?? 0) > 0;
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
