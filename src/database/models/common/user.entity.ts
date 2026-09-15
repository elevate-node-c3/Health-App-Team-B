import { Gender } from '@common/constant/gender.constant';
import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  TableInheritance,
  Index,
} from 'typeorm';

@Entity('users')
@TableInheritance({ column: { type: 'varchar', name: 'role' } })
export class User {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ type: 'varchar' })
  userName!: string;

  @Index()
  @Column({ type: 'varchar', unique: true })
  email!: string;

  @Index()
  @Column({ type: 'int', unique: true })
  number!: string;

  @Column({ type: 'enum', enum: Gender })
  gender!: Gender;

  @Column({ type: 'date' })
  dob!:Date

  @Column({ type: 'varchar' })
  password!: string;

  @Column({ type: 'varchar', nullable: true })
  otp?: string | null;

  @Column({ type: 'varchar', nullable: true })
  otpPurpose?: string | null;

  @Column({ type: 'timestamp', nullable: true })
  otpExpiry?: Date | null;

  @Column({ type: 'varchar' })
  role!: string;

  @Column({ type: 'boolean', default: false })
  isVerified?: boolean;

  @CreateDateColumn()
  createdAt!: Date;

  @UpdateDateColumn()
  updatedAt!: Date;
}