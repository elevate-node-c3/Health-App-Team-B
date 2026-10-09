import { Module } from '@nestjs/common';
import { UsersService } from './users.service';
import { UsersController } from './users.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { User } from './user.entity';
import { UsersFactory } from './users.factory';
import { UsersRepository } from './users.repository';
import { SavedCard } from '@modules/card/saveCard.entity';

@Module({
  imports: [TypeOrmModule.forFeature([User,SavedCard])],
  controllers: [UsersController],
  providers: [UsersService, UsersFactory, UsersRepository],
  exports: [UsersService,UsersRepository],
})
export class UsersModule {}
