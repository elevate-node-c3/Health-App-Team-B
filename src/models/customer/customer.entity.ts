import { User } from '@models/common/user.entity';
import { ChildEntity, Column } from 'typeorm';

@ChildEntity('customer')

export class Customer extends User {
  @Column({ type: 'date' })
  dob!: Date;
}