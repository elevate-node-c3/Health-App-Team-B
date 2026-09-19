import { User } from '@modules/users';
import { ChildEntity } from 'typeorm';

@ChildEntity('customer')
export class Customer extends User {}
