import { Module } from '@nestjs/common';
import { UsersService } from './users.service';
import { UsersController } from './users.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { User } from './user.entity';
import { UsersFactory } from './users.factory';
import { UsersRepository } from './users.repository';
import { SavedCard } from '@database/models/card/saveCard.entity';

@Module({
  imports: [TypeOrmModule.forFeature([User,SavedCard])],
  controllers: [UsersController],
  providers: [UsersService, UsersFactory, UsersRepository],
  exports: [UsersService],
})
export class UsersModule {}
