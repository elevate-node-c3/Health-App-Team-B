import {
  BadRequestException,
  ForbiddenException,
  Inject,
  Injectable,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Appointment } from '../../database/models/appointment/appointment.entity'; // adjust
import { COMPLETED } from '../booking/bookingStatus.map';
import { EventsPublisher } from '../event/event.publisher'; 
import { Prescription } from '../../database/models/Prescription/Prescription.entity';
import { PRESCRIPTION_STORAGE, type PrescriptionStorage } from './prescriptionStorage';

const AUDIENCE = 'prescription-download';
const LINK_TTL_SECONDS = 600; // 10 minutes
const INVALID_LINK = 'This link is invalid or has expired';

@Injectable()
export class PrescriptionsService {
  private readonly logger = new Logger(PrescriptionsService.name);

  constructor(
    @InjectRepository(Prescription) private readonly prescriptions: Repository<Prescription>,
    @InjectRepository(Appointment) private readonly appointments: Repository<Appointment>,
    @Inject(PRESCRIPTION_STORAGE) private readonly storage: PrescriptionStorage,
    private readonly jwt: JwtService,
    private readonly config: ConfigService,
    private readonly events: EventsPublisher,
  ) {}

  // Step 1: the app asks for a link. Ownership is checked in the query itself.
  async createDownloadLink(userId: string, appointmentId: string) {
    const prescription = await this.prescriptions
      .createQueryBuilder('p')
      .innerJoin('p.appointment', 'a')
      .where('a.id = :appointmentId', { appointmentId })
      .andWhere('a.user_id = :userId', { userId })
      .andWhere('a.status IN (:...done)', { done: COMPLETED }) // BR-30: completed only
      .getOne();

    // Same answer for: not yours, doesn't exist, not completed, no prescription. Nothing leaks.
    if (!prescription) throw new NotFoundException('Prescription not available');

    // Signed with its own secret + audience, so a normal login token can never be used as a download link.
    // `sub` = the user it was issued to. That is what makes a forwarded link useless.
    const token = await this.jwt.signAsync(
      { sub: userId, pid: prescription.id },
      {
        secret: this.config.getOrThrow<string>('PRESCRIPTION_LINK_SECRET'),
        audience: AUDIENCE,
        expiresIn: LINK_TTL_SECONDS,
      },
    );

    return {
      url: `/prescriptions/download?token=${token}`,
      expiresAt: new Date(Date.now() + LINK_TTL_SECONDS * 1000).toISOString(),
    };
  }

  // Step 2: the app opens the link, logged in. Signature, expiry AND identity are all checked.
  async openForDownload(userId: string, token: string) {
    let payload: { sub: string; pid: string };
    try {
      payload = await this.jwt.verifyAsync(token, {
        secret: this.config.getOrThrow<string>('PRESCRIPTION_LINK_SECRET'),
        audience: AUDIENCE,
      });
    } catch {
      throw new ForbiddenException(INVALID_LINK);
    }
    // Forwarded to someone else: logged in as user B, link was issued to user A.
    // Deliberately the same message as "expired", so nothing is revealed.
    if (payload.sub !== userId) throw new ForbiddenException(INVALID_LINK);

    // Re-check ownership in the DB at download time, not just what the token claims.
    const prescription = await this.prescriptions
      .createQueryBuilder('p')
      .innerJoin('p.appointment', 'a')
      .where('p.id = :id', { id: payload.pid })
      .andWhere('a.user_id = :userId', { userId })
      .getOne();
    if (!prescription) throw new NotFoundException('Prescription not available');

    const file = await this.storage.open(prescription.storageKey);
    if (!file) {
      // Edge case: the record says it exists, storage disagrees. Tell ops loudly, tell the user calmly.
      this.logger.error(
        `Prescription ${prescription.id}: record exists but file "${prescription.storageKey}" is missing from storage`,
      );
      throw new NotFoundException({
        code: 'PRESCRIPTION_FILE_MISSING',
        message: 'This file is temporarily unavailable. Please contact support.',
      });
    }

    return {
      ...file,
      contentType: prescription.contentType,
      filename: `prescription-${prescription.id}.pdf`,
    };
  }

  // Nothing in the app creates prescriptions yet (out of scope per the story). Call this from a seed
  // script or a small admin route. It is also where the required domain event is published.
  async issue(appointmentId: string, storageKey: string): Promise<Prescription> {
    const appointment = await this.appointments.findOne({ where: { id: appointmentId } });
    if (!appointment || !COMPLETED.includes(appointment.status)) {
      throw new BadRequestException('Only a completed appointment can have a prescription');
    }
    // A second prescription for the same appointment hits the UNIQUE constraint and fails, on purpose.
    const saved = await this.prescriptions.save(
      this.prescriptions.create({ appointment, storageKey, issuedAt: new Date() }),
    );
    await this.events.publish('prescription.issued', {
      prescriptionId: saved.id,
      appointmentId,
      userId: appointment.userId, // so a notification consumer can tell the patient it's ready
    });
    return saved;
  }
}