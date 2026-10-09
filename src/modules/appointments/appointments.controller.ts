import { Body, Controller, Get, Param, Patch } from '@nestjs/common';
import { Auth, User  } from '@common/decorators';
import { AppointmentsService } from './appointments.service';
import {
  AppointmentIdSchema,
  CancelAppointmentSchema,
  RescheduleAppointmentSchema,
  type AppointmentIdDto,
  type CancelAppointmentDto,
  type RescheduleAppointmentDto,
} from './dto';

@Auth(['customer'])
@Controller('appointments')
export class AppointmentsController {
  constructor(private readonly appointmentsService: AppointmentsService) {}

  // Opens the cancel dialog: free or late, the refund amount, and a quoteId valid for 2 minutes.
  @Get(':id/cancellation-preview')
  previewCancellation(@Param({ schema: AppointmentIdSchema }) params: AppointmentIdDto, @User('id') userId: string) {
    return this.appointmentsService.previewCancel(userId, params.id);
  }

  @Patch(':id/cancel')
  cancel(
    @Param({ schema: AppointmentIdSchema }) params: AppointmentIdDto,
    @Body({ schema: CancelAppointmentSchema }) dto: CancelAppointmentDto,
    @User('id') userId: string,
  ) {
    return this.appointmentsService.cancel(userId, params.id, dto);
  }

  @Patch(':id/reschedule')
  reschedule(
    @Param({ schema: AppointmentIdSchema }) params: AppointmentIdDto,
    @Body({ schema: RescheduleAppointmentSchema }) dto: RescheduleAppointmentDto,
    @User('id') userId: string,
  ) {
    return this.appointmentsService.reschedule(userId, params.id, dto);
  }
}``