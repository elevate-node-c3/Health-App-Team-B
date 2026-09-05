import { ChildEntity } from 'typeorm';
import { User } from '@models/common/user.entity';

@ChildEntity('admin')
export class Admin extends User {}