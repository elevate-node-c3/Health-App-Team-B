import { InjectRepository } from '@nestjs/typeorm';
import { Injectable } from '@nestjs/common';
import { Repository } from 'typeorm';
import { AbstractRepository } from '../abstract.repository';
import { GuestSession } from './guest-session.entity';

@Injectable()
export class GuestSessionRepository extends AbstractRepository<GuestSession> {
  constructor(
    @InjectRepository(GuestSession)
    private readonly guestSessionRepo: Repository<GuestSession>,
  ) {
    super(guestSessionRepo);
  }
}