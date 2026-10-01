import { Controller } from '@nestjs/common';
import { EventPattern, Payload } from '@nestjs/microservices';
import { NotificationEmailService } from './services/email.service';
import { PushService } from './services/push.service';
import { ReminderService } from './services/reminder.service';

@Controller()
export class NotificationListenerController {
  constructor(
    private readonly notificationEmailService: NotificationEmailService,
    private readonly pushService: PushService,
    private readonly reminderService:ReminderService
  ) {}

  @EventPattern('doctor.favorited')
  async handleDoctorFavorited(
    @Payload()
    data: {
      eventId: string;
      userId: string;
      doctorId: string;
    },
  ) {
    try {
      console.log(
        `[Notification Service] Created notification for user: ${data.userId} because of doctor: ${data.doctorId}`,
      );
    } catch (error) {
      console.error('Failed to create notification', error);
    }
  }

  @EventPattern('doctor.unfavorited')
  async handleDoctorUnfavorited(
    @Payload()
    data: {
      eventId: string;
      userId: string;
      doctorId: string;
    },
  ) {
    try {
      console.log(
        `[Notification Service] Doctor unfavorited notification handled for user: ${data.userId}`,
      );
    } catch (error) {
      console.error('Failed to handle unfavorite notification', error);
    }
  }

  @EventPattern('appointment.booked')
  async handleAppointmentBooked(
    @Payload()
    data: {
      appointmentId: string;
      userId: string;
      doctorId: string;
      email: string;
    },
  ) {
    await this.notificationEmailService.sendAppointmentBookedEmail(
      data.email,
      data.appointmentId,
    );

    await this.pushService.sendPushNotification(
      data.userId,
      'Appointment Confirmed',
      `Your appointment ${data.appointmentId} has been booked successfully.`,
    );
  }

  @EventPattern('appointment.booked')
  async handleAppointmentReminder(
    @Payload()
    data: {
      appointmentId: string;
      userId: string;
      doctorName: string;
      startsAt: string;
    },
  ) {
    await this.reminderService.scheduleAppointmentReminder(
      data.userId,
      data.appointmentId,
      data.doctorName,
      data.startsAt,
    );
  }
  
}