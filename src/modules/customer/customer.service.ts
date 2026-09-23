import { OwnerType } from '@common/enums';
import { RecentSearchRepository } from '@database/models/recentSearch/recent-search.repository';
import { Injectable } from '@nestjs/common';

@Injectable()
export class CustomerService {
  constructor(private readonly recentSearchRepository: RecentSearchRepository) {}

  async saveSearch(ownerId: string, ownerType: OwnerType, term: string) {
    const normalizedTerm = term.trim().toLowerCase();
    await this.recentSearchRepository.upsertSearch(ownerId, ownerType, normalizedTerm);
  }
}
