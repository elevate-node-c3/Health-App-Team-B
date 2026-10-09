import { Injectable } from '@nestjs/common';
import {
  InjectRepository,
} from '@nestjs/typeorm';
import {
  Repository,
} from 'typeorm';

import {
  AssistantUsage,
} from './assistant-usage.entity';

export interface RecordAssistantUsageInput {
  userId: string | null;

  deviceId: string;

  actorType: 'PATIENT' | 'GUEST';

  inputTokens: number;

  outputTokens: number;

  provider: string;

  model: string;

  inputPricePerMillion: number;

  outputPricePerMillion: number;
}

@Injectable()
export class AssistantUsageService {
  constructor(
    @InjectRepository(AssistantUsage)
    private readonly usageRepository:
      Repository<AssistantUsage>,
  ) {}

  calculateCost(
    inputTokens: number,
    outputTokens: number,
    inputPricePerMillion: number,
    outputPricePerMillion: number,
  ): number {
    const inputCost =
      (inputTokens / 1_000_000) *
      inputPricePerMillion;

    const outputCost =
      (outputTokens / 1_000_000) *
      outputPricePerMillion;

    return inputCost + outputCost;
  }

  async record(
    input: RecordAssistantUsageInput,
  ) {
    const totalTokens =
      input.inputTokens +
      input.outputTokens;

    const cost =
      this.calculateCost(
        input.inputTokens,
        input.outputTokens,
        input.inputPricePerMillion,
        input.outputPricePerMillion,
      );

    const usage =
      this.usageRepository.create({
        userId: input.userId,
        deviceId: input.deviceId,
        actorType: input.actorType,

        inputTokens:
          input.inputTokens,

        outputTokens:
          input.outputTokens,

        totalTokens,

        cost,

        inputPricePerMillion:
          input.inputPricePerMillion,

        outputPricePerMillion:
          input.outputPricePerMillion,

        provider:
          input.provider,

        model:
          input.model,
      });

    return this.usageRepository.save(
      usage,
    );
  }

  async getDailyCost(
    userId: string,
    date: string,
  ) {
    const start =
      new Date(`${date}T00:00:00`);

    const end =
      new Date(`${date}T23:59:59.999`);

    const result =
      await this.usageRepository
        .createQueryBuilder('usage')
        .select(
          'COALESCE(SUM(usage.cost), 0)',
          'cost',
        )
        .where(
          'usage.userId = :userId',
          { userId },
        )
        .andWhere(
          'usage.createdAt BETWEEN :start AND :end',
          {
            start,
            end,
          },
        )
        .getRawOne();

    return {
      userId,
      date,
      cost: Number(result.cost),
    };
  }

  async getMonthlyCost(
    start: Date,
    end: Date,
  ): Promise<number> {
    const result =
      await this.usageRepository
        .createQueryBuilder('usage')
        .select(
          'COALESCE(SUM(usage.cost), 0)',
          'cost',
        )
        .where(
          'usage.createdAt >= :start',
          { start },
        )
        .andWhere(
          'usage.createdAt < :end',
          { end },
        )
        .getRawOne();

    return Number(result.cost);
  }
}