import { DoctorSpecialization } from "@common/enums";
import { DoctorsService } from "@modules/doctors";
import { Injectable } from "@nestjs/common";


@Injectable()
export class GetAvailabilityCapability {

  constructor(
    private readonly doctorsService: DoctorsService,
  ) {}

  getAvailability(specialty: DoctorSpecialization,date: string) {
    return this.doctorsService.getAvailability(specialty,date)
  }
}