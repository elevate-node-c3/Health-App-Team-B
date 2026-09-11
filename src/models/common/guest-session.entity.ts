import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  Index,
} from 'typeorm';

type PendingIntent = {
  doctorId: string;
  clinicId: string;
  slotId: string;
  date: string;
  time: string;
};

@Entity('guest_sessions')
export class GuestSession {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Index()
  @Column({ type: 'varchar' })
  deviceId!: string;

  @Column({type: "uuid", nullable: true})
  claimedByUserId!: string | null;

  @Column({type: "jsonb", nullable: true})
  pendingIntent!: PendingIntent | null;

  @CreateDateColumn()
  createdAt!: Date;

  @UpdateDateColumn()
  updatedAt!: Date;
}