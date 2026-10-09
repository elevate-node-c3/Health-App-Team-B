import { Injectable, NotFoundException } from '@nestjs/common';
import { MedicalQuestionRepository } from './medical-question.repository';
import { CreateMedicalQuestionDto } from './dto/create-medical-question.dto';
import { MedicalQuestionStatus } from './medical-question.entity';
import { InjectQueue } from '@nestjs/bullmq';
import { Queue } from 'bullmq';
import { NotificationService } from '@infrastructure/messaging/notification.service';
import { MedicalQuestionEvents } from './medical-question.events';

@Injectable()
export class MedicalQuestionsService {
  constructor(
    private readonly medicalQuestionRepository: MedicalQuestionRepository,

    private readonly notificationService: NotificationService,

    @InjectQueue('medical-question-sla')
    private readonly medicalQuestionQueue: Queue,
  ) {}

  // create a medical question
  async createQuestion(dto: CreateMedicalQuestionDto, userId: string) {
    const medicalQuestion = await this.medicalQuestionRepository.create({ ...dto, user: { id: userId } });

    this.notificationService.emit(MedicalQuestionEvents.ASKED, {
       eventId: `medical-question.asked:${medicalQuestion.id}`,
      questionId: medicalQuestion.id,
      userId,
    });

    // const twentyHours = 20 * 60 * 60 * 1000;
    // const twentyFourHours = 24 * 60 * 60 * 1000;
    const twentyHours = 10_000; // 10 seconds
    const twentyFourHours = 20_000; // 20 seconds


    await this.medicalQuestionQueue.add(
      'escalate-question',
      { questionId: medicalQuestion.id },
      {
        delay: twentyHours,
        jobId: `escalate-question-${medicalQuestion.id}`,
      },
    );

    await this.medicalQuestionQueue.add(
      'breach-question',
      { questionId: medicalQuestion.id },
      {
        delay: twentyFourHours,
        jobId: `breach-question-${medicalQuestion.id}`,
      },
    );

    return medicalQuestion;
  }

  // get all medical questions for a user
  async getMyQuestions(userId: string) {
    const medicalQuestion = await this.medicalQuestionRepository.findMany({ user: { id: userId } });

    return medicalQuestion;
  }

  // get a medical question by id
  async getQuestionById(userId: string, questionId: string) {
    const medicalQuestion = await this.medicalQuestionRepository.getOne({
      id: questionId,
      user: { id: userId },
    });

    if (!medicalQuestion) {
      throw new NotFoundException('Medical question not found');
    }
    return medicalQuestion;
  }

  // delete a medical question by id
  async deleteQuestion(userId: string, questionId: string) {
    const medicalQuestion = await this.medicalQuestionRepository.getOne({
      id: questionId,
      user: { id: userId },
    });

    if (!medicalQuestion) {
      throw new NotFoundException('Medical question not found');
    }

    const result = await this.medicalQuestionRepository.delete({ id: medicalQuestion.id });
    console.log({ result });
    return {
      message: 'Medical question deleted successfully',
    };
  }

  async answerQuestion(questionId: string, answer: string) {
    const medicalQuestion = await this.medicalQuestionRepository.getOne(
      { id: questionId },
      {
        relations: {
          user: true,
        },
      },
    );

    if (!medicalQuestion) {
      throw new NotFoundException('Medical question not found');
    }

    const MEDICAL_DISCLAIMER =
      'The answers are not intended for diagnoses, treatment or prescription. For these, Please consult a doctor';

    const updatedQuestion = await this.medicalQuestionRepository.updateOne(
      { id: questionId },
      {
        answer,
        disclaimer: MEDICAL_DISCLAIMER,
        status: MedicalQuestionStatus.ANSWERED,
        answeredAt: new Date(),
      },
    );

    this.notificationService.emit(MedicalQuestionEvents.ANSWERED, {
        eventId: `medical-question.answered:${medicalQuestion.id}`,
      questionId: medicalQuestion.id,
      userId: medicalQuestion.user.id,
    });

    return updatedQuestion;
  }
}
