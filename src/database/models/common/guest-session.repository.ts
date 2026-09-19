import { InjectRepository } from '@nestjs/typeorm';
import { Injectable } from '@nestjs/common';
import { Repository } from 'typeorm';
import { BaseRepository } from '@shared/repositories';
import { GuestSession } from './guest-session.entity';

@Injectable()
export class GuestSessionRepository extends BaseRepository<GuestSession> {
  constructor(@InjectRepository(GuestSession) private readonly guestSessionRepo: Repository<GuestSession>) {
    super(guestSessionRepo);
  }
}
