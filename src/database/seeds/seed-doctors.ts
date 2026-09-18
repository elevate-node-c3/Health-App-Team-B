import { DataSource } from 'typeorm';

import { Gender } from '@common/constant/gender.constant';
import { DoctorTitle, PlaceType } from '@common/constant';
import { DoctorSpecialization } from '@common/constant/doctor-specialization.enum';

import { Doctor } from '../models/doctor/doctor.entity';
import { Clinic } from '../models/clinic/clinic.entity';
import { DoctorClinic } from '../models/doctorClinic/doctoClinic.entity';

import { AppDataSource } from '@database/data-source';

export async function seedDoctorsModule(
  dataSource: DataSource,
): Promise<void> {
  const doctorRepo = dataSource.getRepository(Doctor);
  const clinicRepo = dataSource.getRepository(Clinic);
  const doctorClinicRepo = dataSource.getRepository(DoctorClinic);

  /*
   * =====================================================
   * CLINICS
   * =====================================================
   */

  const clinicsData = [
    {
      name: 'Nile Medical Centre',
      placeType: PlaceType.CENTRE,
      clinicLocations: [
        {
          governorate: 'Cairo',
          city: 'Nasr City',
        },
      ],
      address: '12 Abbas El Akkad St., Nasr City, Cairo',
    },

    {
      name: 'Alexandria Medical Clinic',
      placeType: PlaceType.CLINIC,
      clinicLocations: [
        {
          governorate: 'Alexandria',
          city: 'Kafr Abdo',
        },
        {
          governorate: 'Alexandria',
          city: 'Smouha',
        },
      ],
      address: '25 Ahmed Shawky St., Kafr Abdo, Alexandria',
    },

    {
      name: 'Cairo Specialist Hospital',
      placeType: PlaceType.HOSPITAL,
      clinicLocations: [
        {
          governorate: 'Cairo',
          city: 'Heliopolis',
        },
      ],
      address: '45 El Merghany St., Heliopolis, Cairo',
    },

    {
      name: 'Giza Medical Centre',
      placeType: PlaceType.CENTRE,
      clinicLocations: [
        {
          governorate: 'Giza',
          city: 'Mohandessin',
        },
        {
          governorate: 'Giza',
          city: 'Dokki',
        },
      ],
      address: '18 Gameat El Dowal St., Mohandessin, Giza',
    },

    {
      name: 'Mansoura Care Clinic',
      placeType: PlaceType.CLINIC,
      clinicLocations: [
        {
          governorate: 'Dakahlia',
          city: 'Mansoura',
        },
      ],
      address: '10 El Gomhoria St., Mansoura',
    },

    {
      name: 'Tanta Medical Hospital',
      placeType: PlaceType.HOSPITAL,
      clinicLocations: [
        {
          governorate: 'Gharbia',
          city: 'Tanta',
        },
      ],
      address: '30 El Bahr St., Tanta',
    },

    {
      name: 'Zagazig Specialist Centre',
      placeType: PlaceType.CENTRE,
      clinicLocations: [
        {
          governorate: 'Sharqia',
          city: 'Zagazig',
        },
      ],
      address: '15 Saad Zaghloul St., Zagazig',
    },

    {
      name: 'Hurghada Medical Clinic',
      placeType: PlaceType.CLINIC,
      clinicLocations: [
        {
          governorate: 'Red Sea',
          city: 'Hurghada',
        },
      ],
      address: '8 Sheraton Road, Hurghada',
    },
  ];

  const clinics: Clinic[] = [];

  for (const clinicData of clinicsData) {
    const clinic = clinicRepo.create({
      name: clinicData.name,
      placeType: clinicData.placeType,
      clinicLocations: clinicData.clinicLocations,
      address: clinicData.address,
      gps: null,
      isActive: true,
    });

    clinics.push(await clinicRepo.save(clinic));
  }

  /*
   * =====================================================
   * DOCTORS
   * =====================================================
   */

  const firstNames = [
    'Ahmed',
    'Mohamed',
    'Omar',
    'Youssef',
    'Mahmoud',
    'Karim',
    'Amr',
    'Hassan',
    'Mostafa',
    'Khaled',
  ];

  const lastNames = [
    'Samir',
    'Hassan',
    'Ali',
    'Ibrahim',
    'Mahmoud',
  ];

  const specializations = [
    DoctorSpecialization.CARDIOLOGY,
    DoctorSpecialization.DERMATOLOGY,
    DoctorSpecialization.PEDIATRICS,
    DoctorSpecialization.NEUROLOGY,
    DoctorSpecialization.ORTHOPEDIC_SURGERY,
    DoctorSpecialization.GASTROENTEROLOGY,
    DoctorSpecialization.ENDOCRINOLOGY,
    DoctorSpecialization.UROLOGY,
    DoctorSpecialization.OPHTHALMOLOGY,
    DoctorSpecialization.PSYCHIATRY,
  ];

  const titles = [
    DoctorTitle.CONSULTANT,
    DoctorTitle.SPECIALIST,
    DoctorTitle.PROFESSOR,
  ];

  const doctors: Doctor[] = [];

  for (let i = 0; i < 50; i++) {
    const doctor = doctorRepo.create({
      fullName: `${firstNames[i % firstNames.length]} ${
        lastNames[Math.floor(i / firstNames.length)]
      }`,

      title: titles[i % titles.length],

      gender:
        i % 2 === 0
          ? Gender.MALE
          : Gender.FEMALE,

      subspecialties:
        specializations[i % specializations.length],

      university:
        i % 2 === 0
          ? 'Cairo University'
          : 'Alexandria University',

      yearsExperience: 3 + (i % 18),

      patientsCount: 500 + i * 125,

      bio: 'Experienced medical professional providing high-quality patient care.',

      ratingAvg: Number(
        (3.5 + (i % 16) * 0.1).toFixed(2),
      ),

      ratingCount: 20 + i * 7,
    });

    doctors.push(await doctorRepo.save(doctor));
  }

  /*
   * =====================================================
   * DOCTOR - CLINIC RELATIONSHIPS
   * =====================================================
   *
   * Every doctor is associated with one of the
   * 8 clinics.
   */

  for (let i = 0; i < doctors.length; i++) {
    const doctor = doctors[i];

    const clinic = clinics[i % clinics.length];

    const doctorClinic = doctorClinicRepo.create({
      doctor,
      clinic,

      fee: 250 + (i % 10) * 50,

      isActive: true,
    });

    await doctorClinicRepo.save(doctorClinic);
  }

  console.log('Doctors module seed completed.');
  console.log(`Doctors: ${doctors.length}`);
  console.log(`Clinics: ${clinics.length}`);
  console.log(`Doctor-Clinic relationships: ${doctors.length}`);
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
