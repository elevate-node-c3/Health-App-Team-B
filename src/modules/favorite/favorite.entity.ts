import { Doctor } from '@modules/doctors/doctor.entity';
import { User } from '@modules/users/user.entity';
import {
  Entity,
  PrimaryGeneratedColumn,
  ManyToOne,
  JoinColumn,
  CreateDateColumn,
  Unique,
  RelationId,
  type Relation,
} from 'typeorm';

@Entity('favorites')
@Unique(['user', 'doctor']) // relation names, not the @RelationId fields
export class Favorite {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @ManyToOne(() => User, { nullable: false, onDelete: 'CASCADE' })
  @JoinColumn({ name: 'user_id' })
  user!: Relation<User>;

  @RelationId((favorite: Favorite) => favorite.user)
  userId!: string;

  @ManyToOne(() => Doctor, { nullable: false, onDelete: 'CASCADE' })
  @JoinColumn({ name: 'doctor_id' })
  doctor!: Relation<Doctor>;

  @RelationId((favorite: Favorite) => favorite.doctor)
  doctorId!: string;

  @CreateDateColumn()
  createdAt!: Date;
}