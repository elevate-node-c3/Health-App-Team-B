import { Module } from '@nestjs/common';
import { AuthModule } from './auth';
import { CustomerModule } from './customer/customer.module';
import { DoctorsModule } from './doctors';
import { ClinicsModule } from './clinics/clinics.module';
import { UsersModule } from './users';
import { CatalogsModule } from './catalog/catalogs.module';
import { AppointmentsModule } from './appointments/appointments.module';
import { FavoriteModule } from './favorite/favorite.module';
import { AppointmentHoldsModule } from './appointment-holds/appointment-holds.module';

const modules = [AuthModule, CustomerModule, DoctorsModule, ClinicsModule, UsersModule, CatalogsModule,FavoriteModule, AppointmentsModule,AppointmentHoldsModule];

@Module({
  imports: modules,
  exports: modules,
})
export class FeaturesModule {}
