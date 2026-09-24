import { DoctorClinic } from '@database/models/doctorClinic/doctoClinic.entity';
import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  RelationId,
  UpdateDateColumn,
} from 'typeorm';

export enum DayOfWeek {
  SUNDAY = 'SUNDAY',
  MONDAY = 'MONDAY',
  TUESDAY = 'TUESDAY',
  WEDNESDAY = 'WEDNESDAY',
  THURSDAY = 'THURSDAY',
  FRIDAY = 'FRIDAY',
  SATURDAY = 'SATURDAY',
}

@Entity('doctor_clinic_working_hours')
export class DoctorClinicWorkingHour {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @ManyToOne(() => DoctorClinic, { nullable: false })
  @JoinColumn({ name: 'doctor_clinic_id' })
  doctorClinic!: DoctorClinic;

  @RelationId((workingHour: DoctorClinicWorkingHour) => workingHour.doctorClinic)
  doctorClinicId!: string;

  @Column({ type: 'enum' ,enum:DayOfWeek})
  dayOfWeek!: DayOfWeek;

  @Column({ type: 'time' })
  startTime!: string;

  @Column({ type: 'time' })
  endTime!: string;

  @CreateDateColumn()
  createdAt!: Date;

  @UpdateDateColumn()
  updatedAt!: Date;
}
