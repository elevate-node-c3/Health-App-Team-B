import { DoctorClinic } from '@database';
import { User } from '@modules/users';
import { Column, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn } from 'typeorm';

export enum AppointmentHoldStatus {
  ACTIVE = 'ACTIVE',
  EXPIRED = 'EXPIRED',
  CONSUMED = 'CONSUMED',
}

@Entity()
export class AppointmentHold {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => User, { nullable: false })
  @JoinColumn({ name: 'user_id' })
  user!: User;

  @ManyToOne(() => DoctorClinic, { nullable: false })
  @JoinColumn({ name: 'doctor_clinic_id' })
  doctorClinic!: DoctorClinic;

  @Column({ type: 'date' })
  appointmentDate: string;

  @Column({ type: 'time' })
  startTime: string;

  @Column({ type: 'numeric', precision: 10, scale: 2 })
  price: number;

  @Column({ type: 'timestamptz' })
  expiresAt: Date;

  @Column({ type: 'enum', enum: AppointmentHoldStatus })
  status: AppointmentHoldStatus;

  @Column({ type: 'boolean', default: false })
  extensionUsed: boolean;
}
