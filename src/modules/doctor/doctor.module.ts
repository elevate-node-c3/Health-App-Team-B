import { Module } from '@nestjs/common';
import { DoctorService } from './doctor.service';
import { DoctorController } from './doctor.controller';
import { DoctorRepository } from '@database/models/doctor/doctor.repository';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Doctor } from '@database/models';

@Module({
  imports: [    TypeOrmModule.forFeature([Doctor]),],
  controllers: [DoctorController],
  providers: [DoctorService, DoctorRepository],
})
export class DoctorModule {}
