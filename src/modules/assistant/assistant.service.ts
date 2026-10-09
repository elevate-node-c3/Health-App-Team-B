
import { Injectable } from '@nestjs/common';
import { AiSafetyService } from './safety/ai-safety.service';
import { EmergencyService } from './safety/emergency.service';
import { AssistantUsageLimitService } from './usage/assistant-usage-limit.service';

@Injectable()
export class AssistantService {
  constructor(
    private readonly aiSafetyService: AiSafetyService,
    private readonly emergencyService: EmergencyService,
    private readonly usageLimitService:AssistantUsageLimitService,
  ) {}

  async chat(message: string , userId: string | null,  deviceId: string,) {



     const actorType =
      userId
        ? 'PATIENT'
        : 'GUEST';

    const limitResult =
      await this.usageLimitService
        .consumeDailyMessage(
          actorType,
          userId,
          deviceId,
        );

    if (!limitResult.allowed) {
      return {
        allowed: false,
        message:
          actorType === 'PATIENT'
            ? 'You have reached your daily AI assistant limit. Please try again tomorrow.'
            : 'You have reached today’s AI assistant limit for this device. Please try again tomorrow.',
      };
    }



    const emergency = this.emergencyService.detect(message);

    if (emergency) {
      return {
        message: emergency,
      };
    }

    const aiResponse = await this.generateAIResponse(message);

    const safetyResult = this.aiSafetyService.checkResponse(aiResponse);

    if (!safetyResult.safe) {
      return {
        message:
          'I cannot diagnose medical conditions, prescribe medication, or provide dosages. Please consult a qualified doctor.',
      };
    }

    return {
      message: aiResponse,
    };
  }

  private async generateAIResponse(message: string) {
    // logic of AI response 
    return 'AI response';
  }
}

