import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Appointment } from '../../database/models/appointment/appointment.entity';
import { PrescriptionsModule } from '../Prescriptions/prescriptions.module';
import { BookingsController } from './booking.controller';
import { BookingsService } from './booking.service';

@Module({
  imports: [TypeOrmModule.forFeature([Appointment]), PrescriptionsModule],
  controllers: [BookingsController],
  providers: [BookingsService],
})
export class BookingsModule {}