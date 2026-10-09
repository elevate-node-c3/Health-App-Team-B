import { Injectable } from '@nestjs/common';
import { MedicalQuestion } from './medical-question.entity';
import { InjectRepository } from '@nestjs/typeorm';
import { BaseRepository } from '@common';
import { Repository } from 'typeorm';

@Injectable()
export class MedicalQuestionRepository extends BaseRepository<MedicalQuestion> {
  constructor(
    @InjectRepository(MedicalQuestion)
    private readonly medicalQuestionRepo: Repository<MedicalQuestion>,
  ) {
    super(medicalQuestionRepo);
  }
}
