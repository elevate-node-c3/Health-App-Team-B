import { User } from '@modules/users/user.entity';
import { ChildEntity } from 'typeorm';

@ChildEntity('admin')
export class Admin extends User {}
