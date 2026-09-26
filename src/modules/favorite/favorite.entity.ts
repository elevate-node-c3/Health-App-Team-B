import { Doctor } from '@modules/doctors/doctor.entity';
import { User } from '@modules/users/user.entity';
import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  JoinColumn,
  CreateDateColumn,
  Unique,
  Index,
  RelationId,
} from 'typeorm';

@Entity('favorites')
@Unique(['userId', 'doctorId'])
export class Favorite {
  @PrimaryGeneratedColumn('uuid')
  id!: string;


  @ManyToOne(() => User, { nullable: false })
  @JoinColumn({ name: 'user_id' })
  user!: User;

  @RelationId((favorite: Favorite) => favorite.user)
  userId!: string;


  @ManyToOne(() => Doctor, { nullable: false })
  @JoinColumn({ name: 'doctor_id' })
  doctor!: Doctor;

  @RelationId((favorite: Favorite) => favorite.doctor)
  doctorId!: string;

  @CreateDateColumn()
  createdAt!: Date;
}
