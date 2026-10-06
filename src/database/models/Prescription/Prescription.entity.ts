import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  OneToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import type { Relation } from 'typeorm';
import { Appointment } from '../appointment/appointment.entity'; // adjust

@Entity('prescriptions')
export class Prescription {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @OneToOne(() => Appointment, (a) => a.prescription, { nullable: false, onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'appointment_id' })
  appointment!: Relation<Appointment>;

  @Column({ type: 'varchar' })
  storageKey!: string;

  @Column({ type: 'varchar', default: 'application/pdf' })
  contentType!: string;

  @Column({ type: 'timestamp' })
  issuedAt!: Date;

  @CreateDateColumn()
  createdAt!: Date;
}