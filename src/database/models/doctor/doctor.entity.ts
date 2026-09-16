import { DoctorTitle, Gender } from '@common/constant';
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
import { Specialty } from '../speciality/specialty.entity';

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

  @Index()
  @ManyToOne(() => Specialty, { nullable: false })
  @JoinColumn({ name: 'specialty_id' })
  specialty!: Specialty;

  @RelationId((doctor: Doctor) => doctor.specialty)
  specialtyId!: string;

  @Column({ type: 'text', array: true, default: '{}' })
  subspecialties!: string[];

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