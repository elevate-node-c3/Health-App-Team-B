import { PolicyRepository } from '@database/models/policy/policy.repository';
import { Injectable, NotFoundException } from '@nestjs/common';

@Injectable()
export class PolicyService {
  constructor(
    private readonly policyRepository: PolicyRepository,
  ) {}

  async getPolicy(key: string) {
    const policy = await this.policyRepository.findByKey(key);

    if (!policy) {
      throw new NotFoundException('Policy not found');
    }

    return policy;
  }
}