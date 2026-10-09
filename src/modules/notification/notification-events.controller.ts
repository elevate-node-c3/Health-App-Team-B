import { Controller } from '@nestjs/common';
import { EventPattern, Payload } from '@nestjs/microservices';

@Controller()
export class NotificationEventsController {
  @EventPattern('medical-question.asked')
  handleQuestionAsked(
    @Payload() data: { questionId: string; userId: string },
  ) {
    console.log('Medical Question Asked:', data);
  }

  @EventPattern('medical-question.answered')
  handleQuestionAnswered(
    @Payload() data: { questionId: string; userId: string },
  ) {
    console.log('Medical Question Answered:', data);
  }

  @EventPattern('medical-question.breach')
  handleQuestionBreached(
    @Payload() data: { questionId: string; userId: string },
  ) {
    console.log('Medical Question Breached:', data);
  }
}