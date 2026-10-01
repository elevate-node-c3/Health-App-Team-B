import { Processor, WorkerHost } from "@nestjs/bullmq";
import { AppointmentHoldService } from "./appointment-hold.service";
import { Job } from "bullmq";




@Processor('appointment-hold-expiration')
export class AppointmentHoldProcessor extends WorkerHost {
    
    constructor(
        private readonly appointmentHoldService:AppointmentHoldService
    ){
        super()
    }

    async process(job: Job<{holdId:string}>){
        if(job.name === 'expire-hold'){

            const {holdId} = job.data

               console.log(`Processing expiration for hold: ${holdId}`);

               await this.appointmentHoldService.expireHold(holdId)

        }
    }

}