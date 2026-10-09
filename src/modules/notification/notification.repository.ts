import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { FindOptionsWhere, LessThan, MoreThanOrEqual, Repository } from 'typeorm';

import { Notification } from './notification.entity';
import { BaseRepository } from '@common';

export type NotificationGroup = 'newest' | 'old';

@Injectable()
export class NotificationRepository extends BaseRepository<Notification> {
  constructor(
    @InjectRepository(Notification)
    private readonly notificationRepo: Repository<Notification>,
  ) {
    super(notificationRepo);
  }

async getGroup(
  userId: string,
  group: NotificationGroup,
  cutoff: Date,
  page: number,
  limit: number,
) {
  const where: FindOptionsWhere<Notification> = {
    user: { id: userId },
    createdAt:
      group === 'newest'
        ? MoreThanOrEqual(cutoff)
        : LessThan(cutoff),
  };

  const [items, total] = await this.notificationRepo.findAndCount({
    where,
    order: { createdAt: 'DESC' },
    skip: (page - 1) * limit,
    take: limit,
  });

  return {
    items,
    page,
    limit,
    total,
    hasMore: page * limit < total,
  };
}

async markGroupAsRead(
  userId: string,
  group: NotificationGroup,
  cutoff: Date,
) {
  const where: FindOptionsWhere<Notification> = {
    user: { id: userId },
    isRead: false,
    createdAt:
      group === 'newest'
        ? MoreThanOrEqual(cutoff)
        : LessThan(cutoff),
  };

  const result = await this.notificationRepo.update(where, {
    isRead: true,
  });

  return result.affected ?? 0;
}

async countUnread(userId: string) {
  return this.notificationRepo.count({
    where: {
      user: { id: userId },
      isRead: false,
    },
  });
}
  
}
