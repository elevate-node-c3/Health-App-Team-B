import { Controller } from '@nestjs/common';
import { EventPattern, Payload } from '@nestjs/microservices';

@Controller()
export class NotificationListenerController {
  
  @EventPattern('doctor.favorited')
  async handleDoctorFavorited(@Payload() data: { eventId: string; userId: string; doctorId: string }) {
    try {
      console.log(`[Notification Service] Created notification for user: ${data.userId} because of doctor: ${data.doctorId}`);
    } catch (error) {
      console.error('Failed to create notification', error);
    }
  }

  @EventPattern('doctor.unfavorited')
  async handleDoctorUnfavorited(@Payload() data: { eventId: string; userId: string; doctorId: string }) {
    try {
      console.log(`[Notification Service] Doctor unfavorited notification handled for user: ${data.userId}`);
    } catch (error) {
      console.error('Failed to handle unfavorite notification', error);
    }
  }
}