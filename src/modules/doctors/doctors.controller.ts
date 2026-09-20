import { Public } from '@common/decorators';
import { Controller, Get, ParseEnumPipe, Query } from '@nestjs/common';
import { DoctorsService } from './doctors.service';
import { FilterDoctorSchema, type FilterDoctorDto } from './dto';
import { DoctorSpecialization } from '@common/enums';

@Controller('doctor')
export class DoctorsController {
  constructor(private readonly doctorsService: DoctorsService) {}

  @Public()
  @Get('search')
  searchDoctor(@Query('searchTerm') searchTerm: string) {
    return this.doctorsService.searchDoctor(searchTerm);
  }

  @Public()
  @Get('specialties')
  getSpecialties() {
    return this.doctorsService.getSpecialties();
  }

  @Public()
  @Get('by-specialty')
  bySpecialty(@Query('specialization', new ParseEnumPipe(DoctorSpecialization)) s: DoctorSpecialization) {
    return this.doctorsService.searchBySpecialty(s);
  }

  @Public()
  @Get('filter')
  findDoctors(@Query({ schema: FilterDoctorSchema }) dto: FilterDoctorDto) {
    return this.doctorsService.filterList(dto);
  }
}
