import { Module } from '@nestjs/common';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { UserRepositoriesModule } from '@shared/index';
import { AuthFactoryService } from './factory';
import { TokenModule } from '@modules/token/token.module';

@Module({
  imports: [UserRepositoriesModule, TokenModule],
  controllers: [AuthController],
  providers: [AuthService, AuthFactoryService],
})
export class AuthModule {}