import { BaseRepository } from '@common';
import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Refund } from './refund.entity';

@Injectable()
export class RefundRepository extends BaseRepository<Refund> {
  constructor(@InjectRepository(Refund) private readonly refundRepo: Repository<Refund>) {
    super(refundRepo);
  }
}
