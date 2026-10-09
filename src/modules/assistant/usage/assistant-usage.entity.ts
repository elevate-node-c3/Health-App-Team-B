import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  PrimaryGeneratedColumn,
} from 'typeorm';

@Entity('assistant_usage')
@Index(['userId', 'createdAt'])
@Index(['createdAt'])
export class AssistantUsage {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({
    type: 'uuid',
    nullable: true,
  })
  userId: string | null;

  @Column({
    type: 'varchar',
    length: 100,
  })
  deviceId: string;

  @Column({
    type: 'varchar',
    length: 20,
  })
  actorType: 'PATIENT' | 'GUEST';

  @Column({
    type: 'int',
    default: 0,
  })
  inputTokens: number;

  @Column({
    type: 'int',
    default: 0,
  })
  outputTokens: number;

  @Column({
    type: 'int',
    default: 0,
  })
  totalTokens: number;

  @Column({
    type: 'decimal',
    precision: 12,
    scale: 6,
  })
  cost: number;

  @Column({
    type: 'decimal',
    precision: 12,
    scale: 8,
    default: 0,
  })
  inputPricePerMillion: number;

  @Column({
    type: 'decimal',
    precision: 12,
    scale: 8,
    default: 0,
  })
  outputPricePerMillion: number;

  @Column({
    type: 'varchar',
    length: 100,
  })
  provider: string;

  @Column({
    type: 'varchar',
    length: 100,
  })
  model: string;

  @CreateDateColumn()
  createdAt: Date;
}