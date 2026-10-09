import { DoctorSpecialization } from '@common/enums';
import { Injectable } from '@nestjs/common';


@Injectable()
export class ListSpecialitiesCapability{


  getAllSpecialities(){
      return Object.values(DoctorSpecialization);
  }

}



