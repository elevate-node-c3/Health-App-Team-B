import {
  Injectable,
} from '@nestjs/common';

import {
  InjectRepository,
} from '@nestjs/typeorm';

import {
  LessThan,
  Repository,
} from 'typeorm';

import {
  AssistantConversation,
} from './assistant-conversation.entity';

import {
  AssistantEncryptionService,
} from './assistant-encryption.service';

@Injectable()
export class AssistantConversationService {
  constructor(
    @InjectRepository(AssistantConversation)
    private readonly conversationRepository:
      Repository<AssistantConversation>,

    private readonly encryptionService:
      AssistantEncryptionService,
  ) {}

  async create(
    userId: string,
    content: string,
  ) {
    const encrypted =
      this.encryptionService.encrypt(content);

    const expiresAt = new Date();

    expiresAt.setFullYear(
      expiresAt.getFullYear() + 1,
    );

    const conversation =
      this.conversationRepository.create({
        userId,
        encryptedContent:
          encrypted.encryptedContent,
        iv: encrypted.iv,
        authTag: encrypted.authTag,
        expiresAt,
      });

    return this.conversationRepository.save(
      conversation,
    );
  }

  async getById(
    conversationId: string,
    userId: string,
  ) {
    const conversation =
      await this.conversationRepository.findOne({
        where: {
          id: conversationId,
          userId,
        },
      });

    if (!conversation) {
      return null;
    }

    const content =
      this.encryptionService.decrypt(
        conversation.encryptedContent,
        conversation.iv,
        conversation.authTag,
      );

    return {
      id: conversation.id,
      userId: conversation.userId,
      content,
      createdAt: conversation.createdAt,
    };
  }

  async delete(
    conversationId: string,
    userId: string,
  ) {
    await this.conversationRepository.delete({
      id: conversationId,
      userId,
    });
  }

  async deleteExpired() {
    await this.conversationRepository.delete({
      expiresAt: LessThan(new Date()),
    });
  }
}