import { Injectable } from "@nestjs/common";
import { AppointmentHold } from "./appointment-hold.entity";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import { BaseRepository } from "@common";




@Injectable()
export class AppointmentHoldRepository extends BaseRepository<AppointmentHold>{
    constructor(
        @InjectRepository(AppointmentHold)
        private readonly appointmentHoldRepo : Repository<AppointmentHold>
    ){

        super(appointmentHoldRepo)
    }
}