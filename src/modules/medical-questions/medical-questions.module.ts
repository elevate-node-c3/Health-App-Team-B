import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { MedicalQuestion } from "./medical-question.entity";
import { MedicalQuestionsService } from "./medical-questions.service";
import { MedicalQuestionsController } from "./medical-questions.controller";
import { MedicalQuestionRepository } from "./medical-question.repository";
import { UsersModule } from "@modules/users";
import { BullModule } from "@nestjs/bullmq";
import { MessagingModule } from "@infrastructure/messaging/messaging.module";
import { MedicalQuestionProcessor } from "./medical-question.processor";



@Module({
    imports: [
        TypeOrmModule.forFeature([MedicalQuestion]),
         UsersModule,
         BullModule.registerQueue({
            name:'medical-question-sla'
         }),
         MessagingModule
    ],
    controllers: [MedicalQuestionsController],
    providers: [MedicalQuestionsService,MedicalQuestionRepository,MedicalQuestionProcessor],


})
export class MedicalQuestionsModule {}