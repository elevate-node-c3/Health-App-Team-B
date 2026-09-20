import { UserGender } from '@common/enums';
import { DoctorSpecialization, DoctorTitle } from '@common/enums';
import { DoctorClinic, Favorite } from '@database/models';
import {
  Column,
  CreateDateColumn,
  Entity,
  OneToMany,
  PrimaryGeneratedColumn,
  RelationId,
  UpdateDateColumn,
} from 'typeorm';
import type { Relation } from 'typeorm';

@Entity('doctors')
export class Doctor {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @OneToMany(() => DoctorClinic, (dc) => dc.doctor)
  doctorClinics!: Relation<DoctorClinic[]>;

    @OneToMany(() => Favorite, (favorite) => favorite.doctor)
  favorites!: Favorite[];

  @RelationId((doctor: Doctor) => doctor.doctorClinics)
  doctorClinicIds!: string[];

  @Column({ type: 'varchar', length: 150 })
  fullName!: string;

  @Column({ type: 'varchar', length: 255, nullable: true })
  photoUrl?: string | null;

  @Column({ type: 'enum', enum: DoctorTitle })
  title!: DoctorTitle;

  @Column({ type: 'enum', enum: UserGender })
  gender!: UserGender;

  @Column({
    type: 'enum',
    enum: DoctorSpecialization,
    default: DoctorSpecialization.GENERAL_PRACTITIONER,
  })
  specialization!: DoctorSpecialization;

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

  @Column({
    type: 'boolean',
    default: true,
  })
  isActive!: boolean;



  @CreateDateColumn()
  createdAt!: Date;

  @UpdateDateColumn()
  updatedAt!: Date;
}
