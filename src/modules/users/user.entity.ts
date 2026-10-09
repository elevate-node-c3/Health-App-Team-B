import { UserGender } from '@common/enums/users/user-gender.enum';
import { UserRole } from '@common/enums';
import { SavedCard } from '@modules/card/saveCard.entity';

import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  TableInheritance,
  Index,
  OneToMany,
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

  @Column({ type: 'enum', enum: UserGender })
  gender!: UserGender;

  @Column({ type: 'date' })
  dob!: Date;

  @Column({ type: 'varchar' })
  password!: string;

  @Column({ type: 'varchar', nullable: true })
  otp?: string | null;

  @Column({ type: 'varchar', nullable: true })
  otpPurpose?: string | null;

  @Column({ type: 'timestamp', nullable: true })
  otpExpiry?: Date | null;

  @Column({ type: 'enum', enum: UserRole, default: UserRole.CUSTOMER })
  role!: UserRole;

  @Column({ type: 'boolean', default: false })
  isVerified?: boolean;

  @OneToMany(() => SavedCard, (savedCard) => savedCard.user)
  savedCards!: SavedCard[];

  @Column({ type: 'varchar', nullable: true })
  stripeCustomerId?: string | null;

  @CreateDateColumn()
  createdAt!: Date;

  @UpdateDateColumn()
  updatedAt!: Date;
}
