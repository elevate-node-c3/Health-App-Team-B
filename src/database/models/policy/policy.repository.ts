import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Policy } from './policy.entity';


@Injectable()
export class PolicyRepository {
  constructor(
    @InjectRepository(Policy)
    private readonly repository: Repository<Policy>,
  ) {}

  async findByKey(key: string): Promise<Policy | null> {
    return this.repository.findOne({
      where: {
        key,
      },
    });
  }
}