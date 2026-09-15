import { OwnerType } from '@common/constant/ownerType.constant';
import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  Unique,
  Index,
} from 'typeorm';

@Entity('recent_searches')
@Unique(['ownerId', 'ownerType', 'term'])
export class RecentSearch {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Index()
  @Column({ type: 'uuid' })
  ownerId!: string;

  @Column({ type: 'enum', enum: OwnerType })
  ownerType!: OwnerType;

  @Column({ type: 'varchar', length: 200 })
  term!: string;

  @CreateDateColumn()
  createdAt!: Date;
}