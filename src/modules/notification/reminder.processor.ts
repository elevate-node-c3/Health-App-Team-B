import { Processor, WorkerHost } from '@nestjs/bullmq';
import { Job } from 'bullmq';
import { NotificationService } from './services/notification.service';
import { NotificationType } from './notification.entity';
import { AppointmentsService } from '@modules/appointments/appointments.service';

@Processor('reminder-queue')
export class ReminderProcessor extends WorkerHost {
  constructor(
    private readonly notificationService: NotificationService,
    private readonly appointmentsService: AppointmentsService,
  ) {
    super();
  }

  async process(
    job: Job<{
      userId: string;
      appointmentId: string;
      doctorName: string;
      title: string;
      message: string;
      startsAt: string;
    }>,
  ) {
    if (job.name !== 'appointment-reminder') return;

    const data = job.data;

    const isValid = await this.appointmentsService.isReminderStillValid(
      data.appointmentId,
      data.userId,
      data.startsAt,
    );

    if (!isValid) {
      return;
    }

    await this.notificationService.createNotification({
      eventId: `appointment.reminder:${data.appointmentId}:${new Date(data.startsAt).getTime()}`,
      userId: data.userId,
      type: NotificationType.APPOINTMENT_REMINDER,
      title: data.title,
      message: data.message,
    });
  }
}