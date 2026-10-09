import { Injectable } from '@nestjs/common';
import { QueryFailedError } from 'typeorm';
import { NotificationGroup, NotificationRepository } from '../notification.repository';
import { NotificationType } from '../notification.entity';
import { NotificationService as RabbitMqPublisher } from '@infrastructure/messaging/notification.service';

@Injectable()
export class NotificationService {
  constructor(
    private readonly notificationRepository: NotificationRepository,
    private readonly rabbitMqPublisher: RabbitMqPublisher,
  ) {}

 async createNotification(data: {
  eventId: string;
  userId: string;
  type: NotificationType;
  title: string;
  message: string;
}) {
  const existing = await this.notificationRepository.getOne({
    eventId: data.eventId,
  });

  if (existing) {
    return existing;
  }

  try {
    const notification = await this.notificationRepository.create({
      eventId: data.eventId,
      type: data.type,
      title: data.title,
      message: data.message,
      isRead: false,
      user: { id: data.userId },
    });

    void this.rabbitMqPublisher
      .emit('notification.created', {
        eventId: `notification.created:${notification.id}`,
        notificationId: notification.id,
        userId: data.userId,
        type: data.type,
        title: data.title,
        message: data.message,
      })
      .catch((error) => {
        console.error(
          'Failed to publish notification.created',
          error,
        );
      });

    return notification;
  } catch (error) {
    if (
      error instanceof QueryFailedError &&
      error.driverError?.code === '23505'
    ) {
      const duplicate = await this.notificationRepository.getOne({
        eventId: data.eventId,
      });

      if (duplicate) {
        return duplicate;
      }
    }

    throw error;
  }
}

  async getNotifications(userId: string, newestPage = 1, oldPage = 1, limit = 10) {
    const pageNewest = Math.max(1, Number(newestPage) || 1);
    const pageOld = Math.max(1, Number(oldPage) || 1);
    const safeLimit = Math.min(50, Math.max(1, Number(limit) || 10));

    const cutoff = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);

    const [newest, old] = await Promise.all([
      this.notificationRepository.getGroup(userId, 'newest', cutoff, pageNewest, safeLimit),
      this.notificationRepository.getGroup(userId, 'old', cutoff, pageOld, safeLimit),
    ]);

    return { newest, old };
  }

  async markGroupAsRead(userId: string, group: NotificationGroup) {
    const cutoff = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);

    const updated = await this.notificationRepository.markGroupAsRead(userId, group, cutoff);

    return { updated };
  }

  async getUnreadCount(userId: string) {
    const count = await this.notificationRepository.countUnread(userId);
    return { count };
  }
}
