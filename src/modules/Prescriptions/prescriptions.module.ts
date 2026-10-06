import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { JwtModule } from '@nestjs/jwt';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Appointment } from '../../database/models/appointment/appointment.entity';
import { EventsModule } from '../event/event.module';
import { PrescriptionsController } from './prescriptions.controller';
import { PrescriptionsService } from './prescriptions.service';
import { Prescription } from '../../database/models/Prescription/Prescription.entity';
import { LocalPrescriptionStorage, PRESCRIPTION_STORAGE } from './prescriptionStorage';

@Module({
  imports: [
    TypeOrmModule.forFeature([Prescription, Appointment]),
    ConfigModule,
    EventsModule,
    JwtModule.register({}), // secret is passed per sign/verify call, deliberately separate from the auth secret
  ],
  controllers: [PrescriptionsController],
  providers: [
    PrescriptionsService,
    { provide: PRESCRIPTION_STORAGE, useClass: LocalPrescriptionStorage },
  ],
  exports: [PrescriptionsService],
})
export class PrescriptionsModule {}