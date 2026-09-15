import { Module } from '@nestjs/common';
import { TokenService } from './token.service';
import { JwtModule } from '@nestjs/jwt';
import { TypeOrmModule } from '@nestjs/typeorm';
<<<<<<< Updated upstream
import { RefreshToken } from '@models/common/refresh-token.entity';
import { EventEmitter2 } from '@nestjs/event-emitter';
=======
import { RefreshToken } from '../../database/models/common/refresh-token.entity';
import { RefreshTokenRepository } from '../../database/models/common/refresh-token.repository';
>>>>>>> Stashed changes

@Module({
  imports: [JwtModule.register({}), TypeOrmModule.forFeature([RefreshToken])], //
  providers: [TokenService, RefreshTokenRepository, EventEmitter2],
  exports: [TokenService], // only the service is public API
})
export class TokenModule {}
