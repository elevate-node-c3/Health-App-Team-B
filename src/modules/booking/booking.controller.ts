import { Controller, Get, Param, ParseUUIDPipe, Query, Req, UseGuards, UsePipes } from '@nestjs/common';
import { ZodValidationPipe } from 'nestjs-zod';
import { AuthGuard } from '../../shared/guards/auth.guard'; // ⚠ your Sprint 1 guard. Adjust path/name.
import { BookingsService } from './booking.service';
import { ListBookingsQueryDto } from './booking.dto';

@UseGuards(AuthGuard)
@UsePipes(ZodValidationPipe)
@Controller('bookings')
export class BookingsController {
  constructor(private readonly bookings: BookingsService) {}

  // GET /bookings?tab=upcoming&limit=10&cursor=...
  @Get()
  list(@Req() req: any, @Query() query: ListBookingsQueryDto) {
    return this.bookings.list(req.user.id, query); // ⚠ req.user.id: match what your guard attaches
  }

  // GET /bookings/:id/prescription-link → { url, expiresAt }
  @Get(':id/prescription-link')
  prescriptionLink(@Req() req: any, @Param('id', ParseUUIDPipe) id: string) {
    return this.bookings.getPrescriptionLink(req.user.id, id);
  }

  // GET /bookings/:id/rebook → what the app pre-selects for the NEW booking
  @Get(':id/rebook')
  rebook(@Req() req: any, @Param('id', ParseUUIDPipe) id: string) {
    return this.bookings.getRebookInfo(req.user.id, id);
  }
}