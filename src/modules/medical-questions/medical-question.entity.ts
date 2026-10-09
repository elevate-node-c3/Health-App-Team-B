import { UserGender } from '@common/enums';
import { User } from '@modules/users';
import { Column, CreateDateColumn, Entity, ManyToOne, PrimaryGeneratedColumn, UpdateDateColumn } from 'typeorm';

export enum MedicalQuestionStatus {
  PENDING = 'pending',
  ANSWERED = 'answered',
}

@Entity('medical_questions')
export class MedicalQuestion {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => User, {
    onDelete: 'CASCADE',
  })
  user: User;

  @Column({ type: 'varchar', length: 50 })
  concern: string;

  @Column({ type: 'varchar', length: 250 })
  symptoms!: string;

  @Column({ type: 'enum', enum: UserGender })
  gender!: UserGender;

  @Column({ type: 'int' })
  age: number;

  @Column({
    type: 'enum',
    enum: MedicalQuestionStatus,
    default: MedicalQuestionStatus.PENDING,
  })
  status!: MedicalQuestionStatus;

  @Column({ type: 'text', nullable: true })
  answer?: string | null;

  @Column({ type: 'text', nullable: true })
  disclaimer?: string | null;

  @Column({ type: 'timestamp', nullable: true })
  answeredAt?: Date | null;

  @Column({ type: 'timestamp', nullable: true })
  escalatedAt?: Date | null;

  @Column({ type: 'timestamp', nullable: true })
  breachedAt?: Date | null;

  @CreateDateColumn()
  createdAt!: Date;

  @UpdateDateColumn()
  updatedAt!: Date;
}
