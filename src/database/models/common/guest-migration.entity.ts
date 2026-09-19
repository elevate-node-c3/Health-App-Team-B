import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, Unique } from 'typeorm';

@Entity('guest_migrations')
@Unique(['guestId'])
export class GuestMigration {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ type: 'uuid' })
  guestId!: string;

  @Column({ type: 'uuid' })
  userId!: string;

  @Column({
    type: 'enum',
    enum: ['done', 'skipped_conflict', 'skipped_no_guest'],
  })
  status!: 'done' | 'skipped_conflict' | 'skipped_no_guest';

  @CreateDateColumn()
  processedAt!: Date;
}
