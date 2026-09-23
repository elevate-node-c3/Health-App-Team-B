import { OwnerType } from '@common/enums/users/ownerType.enum';
import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, Unique, Index } from 'typeorm';

@Entity('recent_searches')
@Unique(['ownerId', 'ownerType', 'term'])
export class RecentSearch {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Index()
  @Column({ type: 'varchar', length: 100 })
  ownerId!: string;

  @Column({ type: 'enum', enum: OwnerType })
  ownerType!: OwnerType;

  @Column({ type: 'varchar', length: 200 })
  term!: string;

  @CreateDateColumn()
  createdAt!: Date;
}