// models/common/refresh-token.repository.ts
import { InjectRepository } from '@nestjs/typeorm';
import { Injectable } from '@nestjs/common';
import { Repository } from 'typeorm';
import { BaseRepository } from '@shared/repositories';
import { RefreshToken } from './refresh-token.entity';

@Injectable()
export class RefreshTokenRepository extends BaseRepository<RefreshToken> {
  constructor(@InjectRepository(RefreshToken) refreshTokenRepo: Repository<RefreshToken>) {
    super(refreshTokenRepo);
  }
}
