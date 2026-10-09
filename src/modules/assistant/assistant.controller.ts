
import { Body, Controller, Post, UseGuards } from '@nestjs/common';
import { AssistantService } from './assistant.service';
import { AuthGuard } from '@common';

@Controller('assistant')
export class AssistantController {
  constructor(
    private readonly assistantService: AssistantService,
  ) {}

  @Post('chat')
  @UseGuards(AuthGuard)
  async chat(@Body('message') message: string) {
    return this.assistantService.chat(message);
  }
}

