import { AllowGuest, Public } from '@common/decorators';
import { Controller, Get, Param, ParseEnumPipe, Query, UseGuards } from '@nestjs/common';
import { DoctorsService } from './doctors.service';
import { type DoctorAvailabilityDto, DoctorAvailabilitySchema, FilterDoctorSchema, type FilterDoctorDto } from './dto';
import { DoctorSpecialization } from '@common/enums';
import { Owner } from '@common/decorators/owner.decorator';
import type { RequestOwner } from '@common/decorators/owner.decorator';
import { CustomerService } from '@modules/customer/customer.service';
import { Logger } from '@nestjs/common';
import { AuthGuard } from '@shared/guards';
import { ApiHeader } from '@nestjs/swagger';

@Controller('doctor')
export class DoctorsController {
  private readonly logger = new Logger(DoctorsController.name);

  constructor(
    private readonly doctorsService: DoctorsService,
    private readonly CustomerService: CustomerService,
  ) {}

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

  @AllowGuest()
  @UseGuards(AuthGuard)
  @Get('search')
  async search(@Query('term') term: string, @Owner() owner: RequestOwner) {
    const results = this.doctorsService.searchDoctor(term);
    this.CustomerService.saveSearch(owner.ownerId, owner.ownerType, term).catch((err) => {
      this.logger.error(`Failed to save recent search for ${owner.ownerType}:${owner.ownerId}`, err);
    });
    return results;
  }

  @Public()
  @Get(':doctorId')
  async getDoctorProfile(@Param('doctorId') doctorId: string) {
    return this.doctorsService.getDoctorProfile(doctorId);
  }

  @Public()
  @Get(':doctorId/availability')
  async getDoctorAvailability(
    @Param('doctorId') doctorId: string,
    @Query({ schema: DoctorAvailabilitySchema })
    dto: DoctorAvailabilityDto,
  ) {
    return this.doctorsService.getDoctorAvailability(doctorId, dto.clinicId, dto.from, dto.to);
  }
}
