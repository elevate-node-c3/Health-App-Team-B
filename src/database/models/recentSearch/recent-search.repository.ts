import { BaseRepository } from '@common';
import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { RecentSearch } from './recent-search.entity';
import { OwnerType } from '@common/enums';

@Injectable()
export class RecentSearchRepository extends BaseRepository<RecentSearch> {
  constructor(@InjectRepository(RecentSearch) private readonly recentSearchRepo: Repository<RecentSearch>) {
    super(recentSearchRepo);
  }

  async upsertSearch(ownerId: string, ownerType: OwnerType, term: string): Promise<void> {
    await this.recentSearchRepo.upsert({ ownerId, ownerType, term, createdAt: new Date() }, [
      'ownerId',
      'ownerType',
      'term',
    ]);

    await this.trimHistory(ownerId, ownerType);
  }

  async trimHistory(ownerId: string, ownerType: OwnerType): Promise<void> {
    const excess = await this.recentSearchRepo.find({
      where: { ownerId, ownerType },
      order: { createdAt: 'DESC' },
      skip: 10,
    });

    if (excess.length > 0) {
      // DELETE FROM recent_searches WHERE id IN (104, 105, 106);
      await this.recentSearchRepo.delete(excess.map((row) => row.id));
    }
  }
}
