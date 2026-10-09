import { DoctorSpecialization } from '@common/enums';
import { DoctorsService } from '@modules/doctors';
import { Injectable } from '@nestjs/common';



@Injectable()
export class SearchDoctorsCapability {

  constructor(
    private readonly doctorsService:DoctorsService
  ){}

  

  searchDoctors(specialty:DoctorSpecialization){
    return this.doctorsService.searchBySpecialty(specialty);
  }

}

