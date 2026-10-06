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
  OneToOne,
} from 'typeorm';
import type { Relation } from 'typeorm';
import { DoctorClinic } from '../doctorClinic/doctoClinic.entity';
import { AppointmentStatus } from '../../../common/enums/clinics/appointment.enum';
import { User } from '@modules/users/user.entity';
import { Doctor } from '@modules/doctors/doctor.entity';
import { Prescription } from '../Prescription/Prescription.entity';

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

  @Column({
    type: 'enum',
    enum: AppointmentStatus,
    default: AppointmentStatus.PENDING,
  })
  status!: AppointmentStatus;

  @OneToOne(() => Prescription, (p) => p.appointment)
  prescription?: Relation<Prescription>;

  @CreateDateColumn()
  createdAt!: Date;

  @UpdateDateColumn()
  updatedAt!: Date;
}
