import { DataSource } from 'typeorm';
import { Gender } from '@common/constant/gender.constant';
import { DoctorTitle, PlaceType } from '@common/constant';
import { Specialty } from '../models/speciality/specialty.entity';
import { City } from '../models/city/city.entity';
import { Doctor } from '../models/doctor/doctor.entity';
import { Clinic } from '../models/clinic/clinic.entity';
import { DoctorClinic } from '../models/doctorClinic/doctoClinic.entity';
import { Governorate } from '../models/governorate/governorate.entity';
import { AppDataSource } from '@database/data-source';

export async function seedDoctorsModule(dataSource: DataSource): Promise<void> {
  const specialtyRepo = dataSource.getRepository(Specialty);
  const governorateRepo = dataSource.getRepository(Governorate);
  const cityRepo = dataSource.getRepository(City);
  const doctorRepo = dataSource.getRepository(Doctor);
  const clinicRepo = dataSource.getRepository(Clinic);
  const doctorClinicRepo = dataSource.getRepository(DoctorClinic);

  const cardiology = await specialtyRepo.save(
    specialtyRepo.create({ name: 'Cardiology', isActive: true }),
  );
  await specialtyRepo.save(
    specialtyRepo.create({ name: 'Dermatology', isActive: true }),
  );

  const cairo = await governorateRepo.save(
    governorateRepo.create({ name: 'Cairo' }),
  );

  const nasrCity = await cityRepo.save(
    cityRepo.create({ name: 'Nasr City', governorate: cairo }),
  );

  const doctor = await doctorRepo.save(
    doctorRepo.create({
      fullName: 'Dr. Ahmed Samir',
      title: DoctorTitle.CONSULTANT,
      gender: Gender.MALE,
      specialty: cardiology,          // was: specialtyId: cardiology.id
      subspecialties: ['Heart Failure', 'Echocardiography'],
      university: 'Cairo University',
      yearsExperience: 12,
      patientsCount: 3200,
      bio: 'Consultant cardiologist with 12 years of experience.',
      ratingAvg: 4.8,
      ratingCount: 210,
    }),
  );

  const clinic = await clinicRepo.save(
    clinicRepo.create({
      name: 'Nile Medical Centre',
      placeType: PlaceType.CENTRE,
      governorate: cairo,             // was: governorateId: cairo.id
      city: nasrCity,                 // was: cityId: nasrCity.id
      address: '12 Abbas El Akkad St.',
      isActive: true,
    }),
  );

  await doctorClinicRepo.save(
    doctorClinicRepo.create({
      doctor: doctor,                 // was: doctorId: doctor.id
      clinic: clinic,                 // was: clinicId: clinic.id
      fee: 400,
      isActive: true,
    }),
  );

  console.log('Doctors module seed completed.');
}

if (require.main === module) {
  AppDataSource.initialize()
    .then(async (dataSource) => {
      await seedDoctorsModule(dataSource);
      await dataSource.destroy();
      process.exit(0);
    })
    .catch((err) => {
      console.error('Seed failed:', err);
      process.exit(1);
    });
}