import { Injectable, Logger } from '@nestjs/common';
import * as nodemailer from 'nodemailer';

@Injectable()
export class NotificationEmailService {
  private transporter;
  private readonly logger = new Logger(NotificationEmailService.name);

  constructor() {
    this.transporter = nodemailer.createTransport({
      host: process.env.MAIL_HOST || 'smtp.mailtrap.io',
      port: Number(process.env.MAIL_PORT) || 2525,
      auth: {
        user: process.env.MAIL_USER || 'your_user',
        pass: process.env.MAIL_PASS || 'your_password',
      },
    });
  }

  async sendEmail(
    to: string,
    subject: string,
    htmlContent: string,
  ) {
    try {
      const info = await this.transporter.sendMail({
        from: '"Healthy App" <no-reply@healthyapp.com>',
        to,
        subject,
        html: htmlContent,
      });

      this.logger.log(`Email sent successfully: ${info.messageId}`);

      return info;
    } catch (error) {
      this.logger.error('Failed to send email', error);
      throw error;
    }
  }

  async sendAppointmentBookedEmail(
    to: string,
    appointmentId: string,
  ) {
    const subject = 'Appointment Booking Confirmation';

    const htmlContent = `
      <h2>Appointment Confirmed</h2>

      <p>Your appointment has been booked successfully.</p>

      <p>
        <strong>Appointment ID:</strong> ${appointmentId}
      </p>

      <p>
        Thank you for using Healthy App.
      </p>
    `;

    return this.sendEmail(to, subject, htmlContent);
  }
}
