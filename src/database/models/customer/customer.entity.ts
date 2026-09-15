import { ChildEntity, Column } from 'typeorm';
import { User } from '../common/user.entity';

@ChildEntity('customer')
export class Customer extends User {}