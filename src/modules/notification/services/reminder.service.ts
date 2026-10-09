import { Injectable, Logger } from '@nestjs/common';
import { InjectQueue } from '@nestjs/bullmq';
import { Queue } from 'bullmq';

@Injectable()
export class ReminderService {
  private readonly logger = new Logger(ReminderService.name);

  constructor(
    @InjectQueue('reminder-queue')
    private readonly reminderQueue: Queue,
  ) {}

  async scheduleAppointmentReminder(userId: string, appointmentId: string, doctorName: string, startsAt: string) {
    const appointmentTime = new Date(startsAt);

    const reminderTime = appointmentTime.getTime() - 60 * 60 * 1000;

    const delay = reminderTime - Date.now();

    if (delay <= 0) {
      this.logger.warn(`Reminder time has already passed for appointment ${appointmentId}`);

      return;
    }

    const title = 'Appointment Reminder';

    const message = `Reminder: Your appointment with Dr. ${doctorName} is in 1 hour.`;

    await this.reminderQueue.add(
      'appointment-reminder',
      {
        userId,
        appointmentId,
        doctorName,
        title,
        message,
        startsAt: appointmentTime.toISOString(),
      },
      {
        delay,
        jobId: `appointment-reminder-${appointmentId}-${appointmentTime.getTime()}`,
        removeOnComplete: true,
        removeOnFail: false,
      },
    );

    this.logger.log(`Reminder scheduled for appointment ${appointmentId}`);
  }
}
