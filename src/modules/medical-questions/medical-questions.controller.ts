import { Auth, User } from '@common';
import { Body, Controller, Delete, Get, Param, Post } from '@nestjs/common';
import { type CreateMedicalQuestionDto, CreateMedicalQuestionSchema } from './dto/create-medical-question.dto';
import { MedicalQuestionsService } from './medical-questions.service';

@Controller('medical-questions')
export class MedicalQuestionsController {
  constructor(private readonly medicalQuestionsService: MedicalQuestionsService) {}

  @Post()
  @Auth(['customer'])
  async createQuestion(
    @Body({ schema: CreateMedicalQuestionSchema })
    dto: CreateMedicalQuestionDto,
    @User('id') userId: string,
  ) {
    return this.medicalQuestionsService.createQuestion(dto, userId);
  }

  @Get()
  @Auth(['customer'])
  async getMyQuestions(@User('id') userId: string) {
    return this.medicalQuestionsService.getMyQuestions(userId);
  }

  @Get(':id')
  @Auth(['customer'])
  async getQuestionById(@User('id') userId: string, @Param('id') questionId: string) {
    return this.medicalQuestionsService.getQuestionById(userId, questionId);
  }

  @Delete(':id')
  @Auth(['customer'])
  async deleteQuestion(@User('id') userId: string, @Param('id') questionId: string) {
    return this.medicalQuestionsService.deleteQuestion(userId, questionId);
  }

  @Post(':id/answer')
  async answerQuestion(@Param('id') questionId: string, @Body('answer') answer: string) {
    return this.medicalQuestionsService.answerQuestion(questionId, answer);
  }
}
