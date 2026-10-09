import { AppointmentsService } from '@modules/appointments/appointments.service';
import { Injectable } from '@nestjs/common';



@Injectable()
export class GetAppointmentsCapability {

  constructor(
    private readonly appointmentsService:AppointmentsService
  ){}


  getAllAppointment(userId:string){
    return this.appointmentsService.getAllAppointment(userId)
  }

}

