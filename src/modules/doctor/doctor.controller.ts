import { Public } from '@common/decorators';
import { Controller, Get, Query } from '@nestjs/common';
import { DoctorService } from './doctor.service';

@Controller('doctor')
export class DoctorController {
  constructor(private readonly doctorService: DoctorService) {}


  @Public()
  @Get('search')
  searchDoctor(@Query('searchTerm') searchTerm: string) {
    return this.doctorService.searchDoctor(searchTerm);
  }
  
}
