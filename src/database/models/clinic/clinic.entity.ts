import { PlaceType } from '@common/constant/place-type.constant';
import { ClinicLocation } from '@modules/clinics/types/clinic-locations.type';
import {
  Column,
  CreateDateColumn,
  Entity,
  PrimaryGeneratedColumn,
  UpdateDateColumn
} from 'typeorm';

@Entity('clinics')
export class Clinic {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ type: 'varchar', length: 150 })
  name!: string;

  @Column({ type: 'enum', enum: PlaceType })
  placeType!: PlaceType;

  @Column({ type: 'jsonb' })
  clinicLocations!: ClinicLocation[];

  @Column({ type: 'varchar', nullable: true })
  address?: string | null;

  @Column({
    type: 'geography',
    spatialFeatureType: 'Point',
    srid: 4326,
    nullable: true,
  })
  gps!: string | null;

  @Column({ type: 'boolean', default: true })
  isActive!: boolean;

  @CreateDateColumn()
  createdAt!: Date;

  @UpdateDateColumn()
  updatedAt!: Date;
}