import { Body, Controller, Param, Post, Req } from '@nestjs/common';
import { type CreateAppointmentHoldDto } from './dto';
import { AppointmentHoldService } from './appointment-hold.service';
import { Auth } from '@common';

@Controller('appointment-holds')
export class AppointmentHoldController {
  constructor(private readonly appointmentHoldService: AppointmentHoldService) {}

  @Post()
  @Auth(['customer'])
  async createHold(@Body() dto: CreateAppointmentHoldDto, @Req() req: any) {
    return this.appointmentHoldService.createHold(dto, req.user);
  }

  @Post(':holdId/extend-3ds')
  @Auth(['customer'])
  async extendHoldFor3DS(@Param('holdId') holdId: string, @Req() req: any) {
    return this.appointmentHoldService.extendHoldFor3DS(holdId, req.user.id);
  }
}
