import { Module } from '@nestjs/common';
import { TokenService } from './token.service';
import { RefreshTokenRepository } from '@models/common/refresh-token.repository';
import { JwtModule } from '@nestjs/jwt';
import { TypeOrmModule } from '@nestjs/typeorm';
import { RefreshToken } from '@models/common/refresh-token.entity';

@Module({
  imports: [JwtModule.register({}), TypeOrmModule.forFeature([RefreshToken])], //
  providers: [TokenService, RefreshTokenRepository],
  exports: [TokenService], // only the service is public API
})
export class TokenModule {}
