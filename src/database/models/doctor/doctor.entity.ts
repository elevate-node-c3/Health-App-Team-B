import { DoctorTitle, Gender } from '@common/constant';
import { DoctorSpecialization } from '@common/constant/doctor-specialization.enum';
import {
  Column,
  CreateDateColumn,
  Entity,
  PrimaryGeneratedColumn,
  UpdateDateColumn
} from 'typeorm';

@Entity('doctors')
export class Doctor {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ type: 'varchar', length: 150 })
  fullName!: string;

  @Column({ type: 'varchar', length: 255, nullable: true })
  photoUrl?: string | null;

  @Column({ type: 'enum', enum: DoctorTitle })
  title!: DoctorTitle;

  @Column({ type: 'enum', enum: Gender })
  gender!: Gender;

  @Column({ type: 'enum', enum: DoctorSpecialization, default: DoctorSpecialization.GENERAL_PRACTITIONER })
  subspecialties!: DoctorSpecialization;

  @Column({ type: 'varchar', length: 150, nullable: true })
  university?: string | null;

  @Column({ type: 'smallint', default: 0 })
  yearsExperience!: number;

  @Column({ type: 'integer', default: 0 })
  patientsCount!: number;

  @Column({ type: 'text', nullable: true })
  bio?: string | null;

  @Column({ type: 'numeric', precision: 3, scale: 2, default: 0 })
  ratingAvg!: number;

  @Column({ type: 'integer', default: 0 })
  ratingCount!: number;

  @CreateDateColumn()
  createdAt!: Date;

  @UpdateDateColumn()
  updatedAt!: Date;
}