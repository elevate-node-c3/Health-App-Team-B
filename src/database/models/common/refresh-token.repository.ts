// models/common/refresh-token.repository.ts
import { InjectRepository } from '@nestjs/typeorm';
import { Injectable } from '@nestjs/common';
import { Repository } from 'typeorm';
import { AbstractRepository } from '../abstract.repository';
import { RefreshToken } from './refresh-token.entity';

@Injectable()
export class RefreshTokenRepository extends AbstractRepository<RefreshToken> {
  constructor(
    @InjectRepository(RefreshToken) refreshTokenRepo: Repository<RefreshToken>,
  ) {
    super(refreshTokenRepo);
  }
}