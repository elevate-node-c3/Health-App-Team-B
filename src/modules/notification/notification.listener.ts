// import { Controller } from '@nestjs/common';
// import { EventPattern, Payload } from '@nestjs/microservices';
// import { NotificationEmailService } from './services/email.service';
// import { PushService } from './services/push.service';
// import { ReminderService } from './services/reminder.service';

// @Controller()
// export class NotificationListenerController {
//   constructor(
//     private readonly notificationEmailService: NotificationEmailService,
//     private readonly pushService: PushService,
//     private readonly reminderService:ReminderService
//   ) {}

//   @EventPattern('doctor.favorited')
//   async handleDoctorFavorited(
//     @Payload()
//     data: {
//       eventId: string;
//       userId: string;
//       doctorId: string;
//     },
//   ) {
//     try {
//       console.log(
//         `[Notification Service] Created notification for user: ${data.userId} because of doctor: ${data.doctorId}`,
//       );
//     } catch (error) {
//       console.error('Failed to create notification', error);
//     }
//   }

//   @EventPattern('doctor.unfavorited')
//   async handleDoctorUnfavorited(
//     @Payload()
//     data: {
//       eventId: string;
//       userId: string;
//       doctorId: string;
//     },
//   ) {
//     try {
//       console.log(
//         `[Notification Service] Doctor unfavorited notification handled for user: ${data.userId}`,
//       );
//     } catch (error) {
//       console.error('Failed to handle unfavorite notification', error);
//     }
//   }

//   @EventPattern('appointment.booked')
//   async handleAppointmentBooked(
//     @Payload()
//     data: {
//       appointmentId: string;
//       userId: string;
//       doctorId: string;
//       email: string;
//     },
//   ) {
//     await this.notificationEmailService.sendAppointmentBookedEmail(
//       data.email,
//       data.appointmentId,
//     );

//     await this.pushService.sendPushNotification(
//       data.userId,
//       'Appointment Confirmed',
//       `Your appointment ${data.appointmentId} has been booked successfully.`,
//     );
//   }

//   @EventPattern('appointment.booked')
//   async handleAppointmentReminder(
//     @Payload()
//     data: {
//       appointmentId: string;
//       userId: string;
//       doctorName: string;
//       startsAt: string;
//     },
//   ) {
//     await this.reminderService.scheduleAppointmentReminder(
//       data.userId,
//       data.appointmentId,
//       data.doctorName,
//       data.startsAt,
//     );
//   }

// }

import { Controller } from '@nestjs/common';
import { EventPattern, Payload } from '@nestjs/microservices';

import { NotificationEmailService } from './services/email.service';
import { PushService } from './services/push.service';
import { ReminderService } from './services/reminder.service';
import { NotificationService } from './services/notification.service';
import { NotificationType } from './notification.entity';

@Controller()
export class NotificationListenerController {
  constructor(
    private readonly notificationEmailService: NotificationEmailService,
    private readonly pushService: PushService,
    private readonly reminderService: ReminderService,
    private readonly notificationService: NotificationService,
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
    await this.notificationService.createNotification({
      eventId: data.eventId,
      userId: data.userId,
      type: NotificationType.DOCTOR_FAVORITED,
      title: 'Doctor Added to Favorite',
      message: `Doctor ${data.doctorId} has been added to your favorites`,
    });
  }
  @EventPattern('appointment.booked')
  async handleAppointmentBooked(
    @Payload()
    data: {
      eventId: string;
      appointmentId: string;
      userId: string;
      doctorId: string;
      email: string;
      doctorName: string;
      startsAt: string;
    },
  ) {
    await this.notificationService.createNotification({
      eventId: data.eventId,
      userId: data.userId,
      type: NotificationType.BOOKING_CONFIRMED,
      title: 'Booking Confirmed',
      message: `Your appointment ${data.appointmentId} has been confirmed.`,
    });

    await this.notificationEmailService.sendAppointmentBookedEmail(data.email, data.appointmentId);

    await this.reminderService.scheduleAppointmentReminder(
      data.userId,
      data.appointmentId,
      data.doctorName,
      data.startsAt,
    );
  }

  @EventPattern('medical-question.asked')
  handleQuestionAsked(
    @Payload()
    data: {
      eventId: string;
      questionId: string;
      userId: string;
    },
  ) {
    console.log('Medical Question Asked:', data);
  }

  @EventPattern('medical-question.answered')
  handleQuestionAnswered(
    @Payload()
    data: {
      eventId: string;
      questionId: string;
      userId: string;
    },
  ) {
    console.log('Medical Question Answered:', data);
  }

  @EventPattern('medical-question.breach')
  handleQuestionBreached(
    @Payload()
    data: {
      eventId: string;
      questionId: string;
      userId: string;
    },
  ) {
    console.log('Medical Question Breached:', data);
  }

  @EventPattern('notification.created')
  async handleNotificationCreated(
    @Payload()
    data: {
      eventId: string;
      notificationId: string;
      userId: string;
      type: NotificationType;
      title: string;
      message: string;
    },
  ) {
    try {
      await this.pushService.sendPushNotification(data.userId, data.title, data.message);
    } catch (error) {
      console.error('Failed to send notification push', error);
    }
  }

  @EventPattern('doctor.unfavorited')
  handleDoctorUnfavorited(
    @Payload()
    data: {
      eventId: string;
      userId: string;
      doctorId: string;
    },
  ) {
    // Unfavorite does not create an in-app notification.
  }

  @EventPattern('payment.succeeded')
  handlePaymentSucceeded(
    @Payload()
    data: {
      paymentId: string;
      userId: string;
      holdId: string;
      price: number;
    },
  ) {
    // No in-app notification for this event in the current story.
  }

  @EventPattern('payment.failed')
  handlePaymentFailed(
    @Payload()
    data: {
      holdId: string;
      userId: string;
      price: number;
    },
  ) {
    // No in-app notification for this event in the current story.
  }


  @EventPattern('appointment.rescheduled')
async handleAppointmentRescheduled(
  @Payload()
  data: {
    eventId: string;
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
