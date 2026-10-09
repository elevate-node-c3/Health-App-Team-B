import {
  Injectable,
  Logger,
} from '@nestjs/common';

import {
  AssistantConversationService,
} from '../conversation/assistant-conversation.service';

@Injectable()
export class AssistantRetentionService {
  private readonly logger =
    new Logger(
      AssistantRetentionService.name,
    );

  constructor(
    private readonly conversationService:
      AssistantConversationService,
  ) {}

  async deleteExpiredConversations() {
    await this.conversationService
      .deleteExpired();

    this.logger.log(
      'Expired assistant conversations deleted',
    );
  }
}