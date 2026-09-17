import { DoctorTitle, Gender } from '@common/constant';
import {
  Entity,
  PrimaryGeneratedColumn,
  Column, 
  ManyToOne,
  JoinColumn,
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

  // connect with whatever image service later, e.g. Cloudinary
  @Column({ type: 'varchar', length: 255, nullable: true })
  photoUrl?: string | null;

  @Column({ type: 'enum', enum: DoctorTitle })
  title!: DoctorTitle;

  @Column({ type: 'enum', enum: Gender })
  gender!: Gender;

  @Index()
  @Column({ type: 'uuid' })
  specialtyId!: string;

  @ManyToOne(() => Specialty, { nullable: false })
  @JoinColumn({ name: 'specialty_id' })
  specialty!: Specialty;

  // display-only, not filterable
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

  // cached, not computed on read
  @Column({ type: 'numeric', precision: 3, scale: 2, default: 0 })
  ratingAvg!: number;

  @Column({ type: 'integer', default: 0 })
  ratingCount!: number;

  @CreateDateColumn()
  createdAt!: Date;

  @UpdateDateColumn()
  updatedAt!: Date;
}