import {
  Injectable,
} from '@nestjs/common';

@Injectable()
export class AssistantBudgetService {
  private readonly patientDailyLimit = 50;

  private readonly guestDailyLimit = 10;

  private readonly monthlySpendCeiling =
    Number(
      process.env.ASSISTANT_MONTHLY_SPEND_CEILING ??
      100,
    );

  getDailyLimit(
    actorType: 'PATIENT' | 'GUEST',
  ): number {
    if (actorType === 'PATIENT') {
      return this.patientDailyLimit;
    }

    return this.guestDailyLimit;
  }

  getSpendPercentage(
    currentSpend: number,
  ): number {
    if (this.monthlySpendCeiling <= 0) {
      return 100;
    }

    return (
      currentSpend /
      this.monthlySpendCeiling
    ) * 100;
  }

  getSpendLevel(
    currentSpend: number,
  ): 0 | 60 | 80 | 100 {
    const percentage =
      this.getSpendPercentage(
        currentSpend,
      );

    if (percentage >= 100) {
      return 100;
    }

    if (percentage >= 80) {
      return 80;
    }

    if (percentage >= 60) {
      return 60;
    }

    return 0;
  }

  isMonthlyLimitReached(
    currentSpend: number,
  ): boolean {
    return (
      currentSpend >=
      this.monthlySpendCeiling
    );
  }

  getMonthlySpendCeiling(): number {
    return this.monthlySpendCeiling;
  }
}