import { Injectable, Logger } from '@nestjs/common';

@Injectable()
export class PushService {
  private readonly logger = new Logger(PushService.name);

  async sendPushNotification(
    userId: string,
    title: string,
    message: string,
  ) {
    const deviceToken = `fake-device-token-${userId}`;

    const notification = {
      token: deviceToken,
      notification: {
        title,
        body: message,
      },
      data: {
        userId,
      },
    };

    this.logger.log(`Push notification sent successfully`);

    this.logger.log(`User: ${userId}`);

    this.logger.log(`Title: ${notification.notification.title}`);

    this.logger.log(`Message: ${notification.notification.body}`);

    this.logger.log(`Device Token: ${notification.token}`);

    return {
      success: true,
      userId,
      notification,
    };
  }
}