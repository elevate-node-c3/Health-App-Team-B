import { Public } from '@common/decorators';
import { Controller, Get, Query } from '@nestjs/common';
import { DoctorService } from './doctor.service';
import { FilterDoctorDTO } from './dto/filter-doctor.dto';

@Controller('doctor')
export class DoctorController {
  constructor(private readonly doctorService: DoctorService) {}


  @Public()
  @Get('search')
  searchDoctor(@Query('searchTerm') searchTerm: string) {
    return this.doctorService.searchDoctor(searchTerm);
  }
  
  @Public()
  @Get('filter')
  findDoctors(@Query() dto: FilterDoctorDTO) {
    return this.doctorService.filterList(dto);
  }
}
