import { PlaceType } from '@common/constant/placeType.constant';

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
import { Governorate } from '../governorate/governorate.entity';
import { City } from '../city/city.entity';


@Entity('clinics')
export class Clinic {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ type: 'varchar', length: 150 })
  name!: string;

  @Column({ type: 'enum', enum: PlaceType })
  placeType!: PlaceType;

  @Index()
  @Column({ type: 'uuid' })
  governorateId!: string;

  @ManyToOne(() => Governorate, { nullable: false })
  @JoinColumn({ name: 'governorate_id' })
  governorate!: Governorate;

  @Index()
  @Column({ type: 'uuid' })
  cityId!: string;

  @ManyToOne(() => City, { nullable: false })
  @JoinColumn({ name: 'city_id' })
  city!: City;

  @Column({ type: 'varchar', length: 255, nullable: true })
  address?: string | null;

  // nullable — "no coordinates recorded" edge case. Requires the PostGIS
  // extension enabled on the database (CREATE EXTENSION IF NOT EXISTS postgis;)
  @Column({
    type: 'geography',
    spatialFeatureType: 'Point',
    srid: 4326,
    nullable: true,
  })
  location?: string | null;

  @Column({ type: 'boolean', default: true })
  isActive!: boolean;

  @CreateDateColumn()
  createdAt!: Date;

  @UpdateDateColumn()
  updatedAt!: Date;
}