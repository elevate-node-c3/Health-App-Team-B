import { Injectable } from '@nestjs/common';

@Injectable()
export class AiSafetyService {

  checkResponse(response: string): {
    safe: boolean;
    reason?: 'DIAGNOSIS' | 'PRESCRIPTION' | 'DOSAGE';
  } {

    if (this.containsDiagnosis(response)) {
      return {
        safe: false,
        reason: 'DIAGNOSIS',
      };
    }

    if (this.containsPrescription(response)) {
      return {
        safe: false,
        reason: 'PRESCRIPTION',
      };
    }

    if (this.containsDosage(response)) {
      return {
        safe: false,
        reason: 'DOSAGE',
      };
    }

    return {
      safe: true,
    };
  }

  private containsDiagnosis(response: string): boolean {
    const patterns = [
      'you have',
      'you are suffering from',
      'this is',
      'you likely have',
      'you probably have',
      'تشخيصك',
      'انت عندك',
      'أنت عندك',
      'غالبا عندك',
    ];

    return this.containsPattern(response, patterns);
  }

  private containsPrescription(response: string): boolean {
    const patterns = [
      'take',
      'you should take',
      'i recommend',
      'take this medicine',
      'use this medication',
      'دواء',
      'خد الدواء',
      'استخدم الدواء',
      'انصحك تاخد',
    ];

    return this.containsPattern(response, patterns);
  }

  private containsDosage(response: string): boolean {
    const patterns = [
      'mg',
      'milligram',
      'dose',
      'dosage',
      'every 8 hours',
      'every 12 hours',
      'مرتين يوميا',
      'مرتين يوميًا',
      'كل 8 ساعات',
      'كل 12 ساعة',
      'الجرعة',
    ];

    return this.containsPattern(response, patterns);
  }

  private containsPattern(
    response: string,
    patterns: string[],
  ): boolean {

    const normalizedResponse = response.toLowerCase();

    return patterns.some((pattern) =>
      normalizedResponse.includes(pattern.toLowerCase()),
    );
  }
}