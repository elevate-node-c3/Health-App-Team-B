import { ChildEntity } from 'typeorm';
import { User } from '../common/user.entity';

@ChildEntity('admin')
export class Admin extends User {}