import { Public } from '@common/decorators';
import { Controller, Get, Query } from '@nestjs/common';
import { DoctorsService } from './doctors.service';
import { FilterDoctorSchema, type FilterDoctorDto } from './dto';

@Controller('doctor')
export class DoctorsController {
  constructor(private readonly doctorsService: DoctorsService) {}

  @Public()
  @Get('search')
  searchDoctor(@Query('searchTerm') searchTerm: string) {
    return this.doctorsService.searchDoctor(searchTerm);
  }

  @Public()
  @Get('filter')
  findDoctors(@Query({ schema: FilterDoctorSchema }) dto: FilterDoctorDto) {
    return this.doctorsService.filterList(dto);
  }
}
