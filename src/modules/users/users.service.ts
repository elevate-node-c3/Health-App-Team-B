import { ConflictException, Injectable } from '@nestjs/common';
import { UsersFactory } from './users.factory';
import { UsersRepository } from './users.repository';
import { RegisterDto } from '@modules/auth/dto';
import { QueryFailedError } from 'typeorm';
import { User } from './user.entity';

@Injectable()
export class UsersService {
  constructor(
    private readonly usersFactory: UsersFactory,
    private readonly usersRepository: UsersRepository,
  ) {}

  async createUser(registerDto: RegisterDto) {
    const user = this.usersFactory.createUser(registerDto);
    try {
      const createdUser = await this.usersRepository.create(user);
      return createdUser;
    } catch (error) {
      if (error instanceof QueryFailedError && (error.driverError as any)?.code === '23505')
        throw new ConflictException('User with this email or number already exists');
    }
  }

  async findUserByEmail(email: string) {
    const user = await this.usersRepository.getOne({ email });
    return user;
  }

  async findUserById(id: string) {
    const user = await this.usersRepository.getOne({ id });
    return user;
  }

  async findUserByNumber(number: string) {
    const user = await this.usersRepository.getOne({ number });
    return user;
  }

  async updateUser(id: string, updateData: Partial<User>) {
    const updatedUser = await this.usersRepository.updateOne({ id }, updateData);
    return updatedUser;
  }
  
}
