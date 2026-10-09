import { Module } from '@nestjs/common';

import {
  TypeOrmModule,
} from '@nestjs/typeorm';

import {
  AiSafetyService,
} from './safety/ai-safety.service';

import {
  EmergencyService,
} from './safety/emergency.service';

import {
  AssistantConversation,
} from './conversation/assistant-conversation.entity';

import {
  AssistantConversationService,
} from './conversation/assistant-conversation.service';

import {
  AssistantEncryptionService,
} from './conversation/assistant-encryption.service';

import {
  AssistantUsage,
} from './usage/assistant-usage.entity';

import {
  AssistantUsageService,
} from './usage/assistant-usage.service';

import {
  AssistantBudgetService,
} from './usage/assistant-budget.service';

import {
  AssistantRetentionService,
} from './retention/assistant-retention.service';


import {
  AssistantUsageLimitService,
} from './usage/assistant-usage-limit.service';


@Module({
  imports: [
    TypeOrmModule.forFeature([
      AssistantConversation,
      AssistantUsage,
    ]),
  ],

  providers: [
    AiSafetyService,
    EmergencyService,

    AssistantConversationService,
    AssistantEncryptionService,

    AssistantUsageService,
    AssistantBudgetService,

    AssistantRetentionService,
    AssistantUsageLimitService
  ],

  exports: [
    AiSafetyService,
    EmergencyService,

    AssistantConversationService,

    AssistantUsageService,
    AssistantBudgetService,
  ],
})
export class AssistantModule {}