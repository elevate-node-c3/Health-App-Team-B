import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Appointment } from '../../database/models/appointment/appointment.entity';
import { PrescriptionsService } from '../Prescriptions/prescriptions.service';
import { actionsFor, CANCELLED, COMPLETED, TAB_STATUSES } from './bookingStatus.map';
import { decodeCursor, encodeCursor } from './bookingCursor';
import { ClinicNow, clinicNow, hasStarted } from './clinicTime';
import { BookingCard, BookingPage, ListBookingsQueryDto, RebookInfo } from './booking.dto';

@Injectable()
export class BookingsService {
  constructor(
    @InjectRepository(Appointment) private readonly appointments: Repository<Appointment>,
    private readonly prescriptions: PrescriptionsService,
  ) {}

  async list(userId: string, { tab, limit, cursor }: ListBookingsQueryDto): Promise<BookingPage> {
    const qb = this.appointments
      .createQueryBuilder('a')
      .withDeleted()
      .innerJoinAndSelect('a.doctor', 'd')
      .innerJoinAndSelect('a.doctorClinic', 'dc')
      .innerJoinAndSelect('dc.clinic', 'c')
      .leftJoinAndSelect('a.prescription', 'p')
      .where('a.user_id = :userId', { userId }) 
      .andWhere('a.status IN (:...statuses)', { statuses: TAB_STATUSES[tab] });

    if (cursor) {
      const c = decodeCursor(cursor);
      qb.andWhere('(a.appointmentDate, a.startTime, a.id) < (:d, :t, :id)', c);
    }

    const rows = await qb
      .orderBy('a.appointmentDate', 'DESC')
      .addOrderBy('a.startTime', 'DESC')
      .addOrderBy('a.id', 'DESC') 
      .limit(limit + 1) 
      .getMany();

    const hasMore = rows.length > limit;
    const page = rows.slice(0, limit);
    const now = clinicNow();
    const last = page[page.length - 1];

    return {
      items: page.map((a) => this.toCard(a, now)),
      nextCursor:
        hasMore && last
          ? encodeCursor({ d: last.appointmentDate, t: last.startTime, id: last.id })
          : null,
    };
  }

  async getPrescriptionLink(userId: string, appointmentId: string) {
    return this.prescriptions.createDownloadLink(userId, appointmentId);
  }

  async getRebookInfo(userId: string, appointmentId: string): Promise<RebookInfo> {
    const a = await this.appointments
      .createQueryBuilder('a')
      .withDeleted()
      .innerJoinAndSelect('a.doctor', 'd')
      .where('a.id = :appointmentId', { appointmentId })
      .andWhere('a.user_id = :userId', { userId })
      .getOne();

    if (!a) throw new NotFoundException('Booking not found'); 
    if (!CANCELLED.includes(a.status)) {
      throw new ConflictException('Only a cancelled booking can be re-booked');
    }
    return {
      doctorId: a.doctorId,
      doctorClinicId: a.doctorClinicId,
      doctorAvailable: this.isDoctorActive(a),
    };
  }

  private toCard(a: Appointment, now: ClinicNow): BookingCard {
    const hasPrescription = Boolean(a.prescription);
    return {
      id: a.id,
      date: a.appointmentDate,
      startTime: a.startTime.slice(0, 5),
      endTime: a.endTime.slice(0, 5),
      status: a.status,
      doctor: {
        id: a.doctor.id,
        name: a.doctor.fullName, 
        specialty: a.doctor.specialization,
        photoUrl: a.doctor.photoUrl ?? null,
      },
      clinic: {
        name: a.doctorClinic.clinic.name, // ⚠ assumes DoctorClinic.clinic → { name, area }
        area: a.doctorClinic.clinic.placeType
      },
      actions: actionsFor(a.status, {
        started: hasStarted(a.appointmentDate, a.startTime, now),
        hasPrescription,
        doctorActive: this.isDoctorActive(a),
      }),
      prescription: COMPLETED.includes(a.status) ? { available: hasPrescription } : null,
    };
  }

  private isDoctorActive(a: Appointment): boolean {
    return a.doctor.isActive !== false && !(a.doctor as any).deletedAt;
  }
}