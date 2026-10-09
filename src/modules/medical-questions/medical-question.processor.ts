import { Processor, WorkerHost } from '@nestjs/bullmq';
import { Job } from 'bullmq';
import { MedicalQuestionRepository } from './medical-question.repository';
import { MedicalQuestionStatus } from './medical-question.entity';
import { NotificationService } from '@infrastructure/messaging/notification.service';
import { MedicalQuestionEvents } from './medical-question.events';

@Processor('medical-question-sla')
export class MedicalQuestionProcessor extends WorkerHost {
  constructor(
    private readonly medicalQuestionRepository: MedicalQuestionRepository,
    private readonly notificationService: NotificationService,
  ) {
    super();
  }

  async process(job: Job<{ questionId: string }>): Promise<void> {
    const medicalQuestion = await this.medicalQuestionRepository.getOne(
      { id: job.data.questionId },
      {
        relations: {
          user: true,
        },
      },
    );

    if (!medicalQuestion) {
      return;
    }

    if (job.name === 'escalate-question') {
      if (medicalQuestion.status !== MedicalQuestionStatus.PENDING || medicalQuestion.escalatedAt) {
        return;
      }
      await this.medicalQuestionRepository.updateOne({ id: medicalQuestion.id }, { escalatedAt: new Date() });

      return;
    }

    if (job.name === 'breach-question') {
      if (medicalQuestion.status !== MedicalQuestionStatus.PENDING || medicalQuestion.breachedAt) {
        return;
      }
      await this.medicalQuestionRepository.updateOne({ id: medicalQuestion.id }, { breachedAt: new Date() });

      this.notificationService.emit(MedicalQuestionEvents.BREACHED, {
          eventId: `medical-question.breach:${medicalQuestion.id}`,
        questionId: medicalQuestion.id,
        userId: medicalQuestion.user.id,
      });
    }
  }
}
