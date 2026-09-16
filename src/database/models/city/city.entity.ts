import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  JoinColumn,
  RelationId,
  Index,
  CreateDateColumn,
  UpdateDateColumn,
} from 'typeorm';
import { Governorate } from '../governorate/governorate.entity';

@Entity('cities')
export class City {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ type: 'varchar', length: 100 })
  name!: string;

  @Index()
  @ManyToOne(() => Governorate, { nullable: false })
  @JoinColumn({ name: 'governorate_id' })
  governorate!: Governorate;

  @RelationId((city: City) => city.governorate)
  governorateId!: string;

  @CreateDateColumn()
  createdAt!: Date;

  @UpdateDateColumn()
  updatedAt!: Date;
}