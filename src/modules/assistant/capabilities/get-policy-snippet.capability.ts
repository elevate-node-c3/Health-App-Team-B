import { BadRequestException, Injectable } from '@nestjs/common';
import { PolicyService } from '../services/policy.service';

@Injectable()
export class GetPolicyCapability {
  constructor(
    private readonly policyService: PolicyService,
  ) {}

  async getPolicy(key: string) {
    const allowedPolicies = [
      'cancellation',
      'payment',
      'appointment',
    ];

    if (!allowedPolicies.includes(key)) {
      throw new BadRequestException('Invalid policy');
    }

    return this.policyService.getPolicy(key);
  }
}