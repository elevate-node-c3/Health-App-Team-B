import { PlaceType } from '@common/constant/placeType.constant';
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
  @ManyToOne(() => Governorate, { nullable: false })
  @JoinColumn({ name: 'governorate_id' })
  governorate!: Governorate;

  @RelationId((clinic: Clinic) => clinic.governorate)
  governorateId!: string;

  @Index()
  @ManyToOne(() => City, { nullable: false })
  @JoinColumn({ name: 'city_id' })
  city!: City;

  @RelationId((clinic: Clinic) => clinic.city)
  cityId!: string;

  @Column({ type: 'varchar', length: 255, nullable: true })
  address?: string | null;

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