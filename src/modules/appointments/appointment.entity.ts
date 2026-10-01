import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  JoinColumn,
  RelationId,
  CreateDateColumn,
  UpdateDateColumn,
  Index,
} from 'typeorm';

import { User } from '@modules/users/user.entity';
import { Doctor } from '@modules/doctors/doctor.entity';
import { DoctorClinic } from '@database/models';
import { AppointmentStatus, CancellationType, CancelledBy } from '@common/enums';


@Index(
  'unique_appointment_active_slot',
  ['doctorClinic','startsAt'],
  { unique: true, where: ' "status" IN (\'pending\', \'confirmed\') ' },
)
@Entity('appointments')
export class Appointment {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Index()
  @ManyToOne(() => User, { nullable: false })
  @JoinColumn({ name: 'user_id' })
  user!: User;

  @RelationId((appointment: Appointment) => appointment.user)
  userId!: string;

  @Index()
  @ManyToOne(() => Doctor, { nullable: false })
  @JoinColumn({ name: 'doctor_id' })
  doctor!: Doctor;

  @RelationId((appointment: Appointment) => appointment.doctor)
  doctorId!: string;

  @Index()
  @ManyToOne(() => DoctorClinic, { nullable: false })
  @JoinColumn({ name: 'doctor_clinic_id' })
  doctorClinic!: DoctorClinic;

  @RelationId((appointment: Appointment) => appointment.doctorClinic)
  doctorClinicId!: string;

  @Column({ type: 'date' })
  appointmentDate!: string;

  @Column({ type: 'time' })
  startTime!: string;

  @Column({ type: 'time' })
  endTime!: string;

  @Column({type: 'timestamptz'})
  startsAt!: Date;

  @Column({type: 'timestamptz'})
  endsAt!: Date;

  @Column({type: 'numeric', precision: 10, scale: 2, nullable: true}) // Assuming the amount is stored as a decimal with 2 decimal places
  paidAmount!: string | null;

  @Column({ type: 'varchar', length: 255, nullable: true ,  unique: true })
  paymentId!: string | null;

    // true = the outcome came from the 2-minute grace quote, not from the live 24h check
  @Column({ type: 'boolean', default: false })
  cancellationQuoteHonoured!: boolean;
  
  
  // All empty until the appointment is cancelled.
  @Column({ type: 'timestamptz', nullable: true })
  cancelledAt!: Date | null;

  @Column({ type: 'enum', enum: CancelledBy, nullable: true })
  cancelledBy!: CancelledBy | null;

  @Column({ type: 'enum', enum: CancellationType, nullable: true })
  cancellationType!: CancellationType | null;

  // rescheduledAt empty = never rescheduled, so "only once" is a simple check.
  @Column({ type: 'timestamptz', nullable: true })
  rescheduledAt!: Date | null;

  @Column({ type: 'timestamptz', nullable: true })
  previousStartsAt!: Date | null;

  
  @Column({
    type: 'enum',
    enum: AppointmentStatus,
    default: AppointmentStatus.PENDING,
  })
  status!: AppointmentStatus;

  @CreateDateColumn()
  createdAt!: Date;

  @UpdateDateColumn()
  updatedAt!: Date;
}
