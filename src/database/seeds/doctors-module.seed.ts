
// import { DataSource } from 'typeorm';
// import { Gender } from '@common/constant/gender.constant';
// import { DoctorTitle, PlaceType } from '@common/constant';
// import { Specialty } from '../models/speciality/specialty.entity';
// import { City } from '../models/city/city.entity';
// import { Doctor } from '../models/doctor/doctor.entity';
// import { Clinic } from '../models/clinic/clinic.entity';
// import { DoctorClinic } from '../models/doctorClinic/doctoClinic.entity';
// import { Governorate } from '../models/governorate/governorate.entity';
// import { AppDataSource } from '@database/data-source';

// export async function seedDoctorsModule(dataSource: DataSource): Promise<void> {
//   const specialtyRepo = dataSource.getRepository(Specialty);
//   const governorateRepo = dataSource.getRepository(Governorate);
//   const cityRepo = dataSource.getRepository(City);
//   const doctorRepo = dataSource.getRepository(Doctor);
//   const clinicRepo = dataSource.getRepository(Clinic);
//   const doctorClinicRepo = dataSource.getRepository(DoctorClinic);

//   const cardiology = await specialtyRepo.save(
//     specialtyRepo.create({ name: 'Cardiology', isActive: true }),
//   );
//   await specialtyRepo.save(
//     specialtyRepo.create({ name: 'Dermatology', isActive: true }),
//   );

//   const cairo = await governorateRepo.save(
//     governorateRepo.create({ name: 'Cairo' }),
//   );

//   const nasrCity = await cityRepo.save(
//     cityRepo.create({ name: 'Nasr City', governorate: cairo }),
//   );

//   const doctor = await doctorRepo.save(
//     doctorRepo.create({
//       fullName: 'Ahmed Samir',
//       title: DoctorTitle.CONSULTANT,
//       gender: Gender.MALE,
//       specialty: cardiology,          // was: specialtyId: cardiology.id
//       subspecialties: ['Heart Failure', 'Echocardiography'],
//       university: 'Cairo University',
//       yearsExperience: 12,
//       patientsCount: 3200,
//       bio: 'Consultant cardiologist with 12 years of experience.',
//       ratingAvg: 4.8,
//       ratingCount: 210,
//     }),
//   );

//   const clinic = await clinicRepo.save(
//     clinicRepo.create({
//       name: 'Nile Medical Centre',
//       placeType: PlaceType.CENTRE,
//       governorate: cairo,             // was: governorateId: cairo.id
//       city: nasrCity,                 // was: cityId: nasrCity.id
//       address: '12 Abbas El Akkad St.',
//       isActive: true,
//     }),
//   );

//   await doctorClinicRepo.save(
//     doctorClinicRepo.create({
//       doctor: doctor,                 // was: doctorId: doctor.id
//       clinic: clinic,                 // was: clinicId: clinic.id
//       fee: 400,
//       isActive: true,
//     }),
//   );

//   console.log('Doctors module seed completed.');
// }

// if (require.main === module) {
//   AppDataSource.initialize()
//     .then(async (dataSource) => {
//       await seedDoctorsModule(dataSource);
//       await dataSource.destroy();
//       process.exit(0);
//     })
//     .catch((err) => {
//       console.error('Seed failed:', err);
//       process.exit(1);
//     });
// }


// ============================================================================

import { DataSource } from 'typeorm';

import { Gender } from '@common/constant/gender.constant';
import { DoctorTitle, PlaceType } from '@common/constant';

import { Specialty } from '../models/speciality/specialty.entity';
import { City } from '../models/city/city.entity';
import { Doctor } from '../models/doctor/doctor.entity';
import { Clinic } from '../models/clinic/clinic.entity';
import { DoctorClinic } from '../models/doctorClinic/doctoClinic.entity';
import { Governorate } from '../models/governorate/governorate.entity';
import { User } from '../models/common/user.entity';
import { Appointment } from '../models/appointment/appointment.entity';
import { AppointmentStatus } from '../models/appointment/appointment.enum';
import { Article } from '../models/article/article.entity';
import { AppDataSource } from '@database/data-source';

export async function seedDoctorsModule(dataSource: DataSource) {
  const specialtyRepo = dataSource.getRepository(Specialty);
  const governorateRepo = dataSource.getRepository(Governorate);
  const cityRepo = dataSource.getRepository(City);
  const doctorRepo = dataSource.getRepository(Doctor);
  const clinicRepo = dataSource.getRepository(Clinic);
  const doctorClinicRepo = dataSource.getRepository(DoctorClinic);
  const userRepo = dataSource.getRepository(User);
  const appointmentRepo = dataSource.getRepository(Appointment);
const articleRepo = dataSource.getRepository(Article);
  // =========================================================
  // 1. SPECIALTIES
  // =========================================================

  const specialtyNames = [
    'Cardiology',
    'Dermatology',
    'Pediatrics',
    'Neurology',
    'Orthopedics',
    'Ophthalmology',
    'Dentistry',
    'ENT',
    'Psychiatry',
    'Gastroenterology',
  ];

  const specialties: Record<string, Specialty> = {};

  for (const name of specialtyNames) {
    let specialty = await specialtyRepo.findOne({
      where: { name },
    });

    if (!specialty) {
      specialty = specialtyRepo.create({ name });
      specialty = await specialtyRepo.save(specialty);
    }

    specialties[name] = specialty;
  }

  // =========================================================
  // 2. GOVERNORATES
  // =========================================================

  const governorateNames = ['Cairo', 'Giza'];

  const governorates: Record<string, Governorate> = {};

  for (const name of governorateNames) {
    let governorate = await governorateRepo.findOne({
      where: { name },
    });

    if (!governorate) {
      governorate = governorateRepo.create({ name });
      governorate = await governorateRepo.save(governorate);
    }

    governorates[name] = governorate;
  }

  // =========================================================
  // 3. CITIES
  // =========================================================

  const citiesData = [
    {
      name: 'Nasr City',
      governorate: governorates.Cairo,
    },
    {
      name: 'Heliopolis',
      governorate: governorates.Cairo,
    },
    {
      name: 'Maadi',
      governorate: governorates.Cairo,
    },
    {
      name: 'Dokki',
      governorate: governorates.Giza,
    },
  ];

  const cities: Record<string, City> = {};

  for (const data of citiesData) {
    let city = await cityRepo.findOne({
      where: {
        name: data.name,
        governorate: {
          id: data.governorate.id,
        },
      },
    });

    if (!city) {
      city = cityRepo.create({
        name: data.name,
        governorate: data.governorate,
      });

      city = await cityRepo.save(city);
    }

    cities[data.name] = city;
  }

  // =========================================================
  // 4. CLINICS
  // =========================================================

  const clinicsData = [
    {
      name: 'Nile Medical Centre',
      placeType: PlaceType.CENTRE,
      governorate: governorates.Cairo,
      city: cities['Nasr City'],
      address: '12 Abbas El Akkad St.',
      location: {
        type: 'Point',
        coordinates: [31.33, 30.06],
      } as any,
    },
    {
      name: 'Alfa Medical Center',
      placeType: PlaceType.CENTRE,
      governorate: governorates.Cairo,
      city: cities['Heliopolis'],
      address: '25 El Hegaz St.',
      location: {
        type: 'Point',
        coordinates: [31.315, 30.105],
      } as any,
    },
    {
      name: 'Care Plus Clinic',
      placeType: PlaceType.CLINIC,
      governorate: governorates.Cairo,
      city: cities['Maadi'],
      address: '10 Road 9',
      location: {
        type: 'Point',
        coordinates: [31.25, 29.96],
      } as any,
    },
    {
      name: 'Life Medical Center',
      placeType: PlaceType.CENTRE,
      governorate: governorates.Giza,
      city: cities['Dokki'],
      address: '15 Tahrir St.',
      location: {
        type: 'Point',
        coordinates: [31.211, 30.038],
      } as any,
    },
    {
      name: 'Royal Medical Clinic',
      placeType: PlaceType.CLINIC,
      governorate: governorates.Cairo,
      city: cities['Nasr City'],
      address: '20 Makram Ebeid St.',
      location: {
        type: 'Point',
        coordinates: [31.345, 30.055],
      } as any,
    },
    {
      name: 'Future Medical Center',
      placeType: PlaceType.CENTRE,
      governorate: governorates.Cairo,
      city: cities['Heliopolis'],
      address: '8 Baghdad St.',
      location: {
        type: 'Point',
        coordinates: [31.31, 30.09],
      } as any,
    },
    {
      name: 'Health Point Clinic',
      placeType: PlaceType.CLINIC,
      governorate: governorates.Cairo,
      city: cities['Maadi'],
      address: '18 Street 233',
      location: {
        type: 'Point',
        coordinates: [31.255, 29.955],
      } as any,
    },
    {
      name: 'Prime Care Center',
      placeType: PlaceType.CENTRE,
      governorate: governorates.Giza,
      city: cities['Dokki'],
      address: '30 Mossadak St.',
      location: {
        type: 'Point',
        coordinates: [31.205, 30.04],
      } as any,
    },
  ];

  const clinics: Record<string, Clinic> = {};

  for (const data of clinicsData) {
    let clinic = await clinicRepo.findOne({
      where: {
        name: data.name,
      },
    });

    if (!clinic) {
      clinic = clinicRepo.create({
        name: data.name,
        placeType: data.placeType,
        governorate: data.governorate,
        city: data.city,
        address: data.address,
        location: data.location,
      });
    } else {
      clinic.placeType = data.placeType;
      clinic.governorate = data.governorate;
      clinic.city = data.city;
      clinic.address = data.address;
      clinic.location = data.location;
    }

    clinic = await clinicRepo.save(clinic);

    clinics[data.name] = clinic;
  }

  // =========================================================
  // 5. DOCTORS
  // =========================================================

  const doctorsData = [
    {
      fullName: 'Ahmed Samir',
      title: DoctorTitle.CONSULTANT,
      gender: Gender.MALE,
      specialty: specialties.Cardiology,
      subspecialties: ['Heart Failure', 'Echocardiography'],
      university: 'Cairo University',
      yearsExperience: 12,
      patientsCount: 3200,
      ratingAvg: 4.8,
      ratingCount: 210,
    },
    {
      fullName: 'Mona Hassan',
      title: DoctorTitle.CONSULTANT,
      gender: Gender.FEMALE,
      specialty: specialties.Dermatology,
      subspecialties: ['Cosmetic Dermatology', 'Laser Treatment'],
      university: 'Ain Shams University',
      yearsExperience: 10,
      patientsCount: 2800,
      ratingAvg: 4.7,
      ratingCount: 180,
    },
    {
      fullName: 'Omar Ali',
      title: DoctorTitle.SPECIALIST,
      gender: Gender.MALE,
      specialty: specialties.Pediatrics,
      subspecialties: ['Neonatology', 'Child Nutrition'],
      university: 'Cairo University',
      yearsExperience: 8,
      patientsCount: 2400,
      ratingAvg: 4.6,
      ratingCount: 150,
    },
    {
      fullName: 'Sara Mohamed',
      title: DoctorTitle.CONSULTANT,
      gender: Gender.FEMALE,
      specialty: specialties.Neurology,
      subspecialties: ['Stroke', 'Epilepsy'],
      university: 'Ain Shams University',
      yearsExperience: 15,
      patientsCount: 4100,
      ratingAvg: 4.9,
      ratingCount: 320,
    },
    {
      fullName: 'Karim Adel',
      title: DoctorTitle.SPECIALIST,
      gender: Gender.MALE,
      specialty: specialties.Orthopedics,
      subspecialties: ['Sports Injuries', 'Knee Surgery'],
      university: 'Alexandria University',
      yearsExperience: 7,
      patientsCount: 1900,
      ratingAvg: 4.5,
      ratingCount: 120,
    },
    {
      fullName: 'Nour Ibrahim',
      title: DoctorTitle.CONSULTANT,
      gender: Gender.FEMALE,
      specialty: specialties.Ophthalmology,
      subspecialties: ['Cataract Surgery', 'LASIK'],
      university: 'Cairo University',
      yearsExperience: 11,
      patientsCount: 3000,
      ratingAvg: 4.8,
      ratingCount: 240,
    },
    {
      fullName: 'Youssef Khaled',
      title: DoctorTitle.SPECIALIST,
      gender: Gender.MALE,
      specialty: specialties.Dentistry,
      subspecialties: ['Implants', 'Cosmetic Dentistry'],
      university: 'Ain Shams University',
      yearsExperience: 6,
      patientsCount: 1700,
      ratingAvg: 4.4,
      ratingCount: 100,
    },
    {
      fullName: 'Hana Mahmoud',
      title: DoctorTitle.CONSULTANT,
      gender: Gender.FEMALE,
      specialty: specialties.ENT,
      subspecialties: ['Sinus Surgery', 'Voice Disorders'],
      university: 'Cairo University',
      yearsExperience: 13,
      patientsCount: 3300,
      ratingAvg: 4.7,
      ratingCount: 260,
    },
    {
      fullName: 'Mostafa Ahmed',
      title: DoctorTitle.CONSULTANT,
      gender: Gender.MALE,
      specialty: specialties.Psychiatry,
      subspecialties: ['Anxiety Disorders', 'Depression'],
      university: 'Ain Shams University',
      yearsExperience: 14,
      patientsCount: 3600,
      ratingAvg: 4.8,
      ratingCount: 290,
    },
    {
      fullName: 'Laila Tarek',
      title: DoctorTitle.SPECIALIST,
      gender: Gender.FEMALE,
      specialty: specialties.Gastroenterology,
      subspecialties: ['IBS', 'Endoscopy'],
      university: 'Cairo University',
      yearsExperience: 9,
      patientsCount: 2100,
      ratingAvg: 4.6,
      ratingCount: 160,
    },
    {
      fullName: 'Mohamed Sameh',
      title: DoctorTitle.SPECIALIST,
      gender: Gender.MALE,
      specialty: specialties.Cardiology,
      subspecialties: ['Hypertension', 'Cardiac Imaging'],
      university: 'Cairo University',
      yearsExperience: 9,
      patientsCount: 2600,
      ratingAvg: 4.7,
      ratingCount: 190,
    },
    {
      fullName: 'Reem Wael',
      title: DoctorTitle.SPECIALIST,
      gender: Gender.FEMALE,
      specialty: specialties.Dermatology,
      subspecialties: ['Acne Treatment', 'Skin Diseases'],
      university: 'Ain Shams University',
      yearsExperience: 5,
      patientsCount: 1400,
      ratingAvg: 4.5,
      ratingCount: 90,
    },
  ];

  const doctors: Doctor[] = [];

  for (const data of doctorsData) {
    let doctor = await doctorRepo.findOne({
      where: {
        fullName: data.fullName,
      },
    });

    if (!doctor) {
      doctor = doctorRepo.create({
        fullName: data.fullName,
        title: data.title,
        gender: data.gender,
        specialty: data.specialty,
        subspecialties: data.subspecialties,
        university: data.university,
        yearsExperience: data.yearsExperience,
        patientsCount: data.patientsCount,
        ratingAvg: data.ratingAvg,
        ratingCount: data.ratingCount,
        isActive: true,
      });
    } else {
      doctor.title = data.title;
      doctor.gender = data.gender;
      doctor.specialty = data.specialty;
      doctor.subspecialties = data.subspecialties;
      doctor.university = data.university;
      doctor.yearsExperience = data.yearsExperience;
      doctor.patientsCount = data.patientsCount;
      doctor.ratingAvg = data.ratingAvg;
      doctor.ratingCount = data.ratingCount;
      doctor.isActive = true;
    }

    doctor = await doctorRepo.save(doctor);

    doctors.push(doctor);
  }

  // =========================================================
  // 6. DOCTOR + CLINIC
  // =========================================================

  const doctorClinicsData = [
    {
      doctor: doctors[0],
      clinic: clinics['Nile Medical Centre'],
      fee: 400,
    },
    {
      doctor: doctors[0],
      clinic: clinics['Care Plus Clinic'],
      fee: 350,
    },
    {
      doctor: doctors[1],
      clinic: clinics['Alfa Medical Center'],
      fee: 300,
    },
    {
      doctor: doctors[2],
      clinic: clinics['Life Medical Center'],
      fee: 250,
    },
    {
      doctor: doctors[3],
      clinic: clinics['Nile Medical Centre'],
      fee: 500,
    },
    {
      doctor: doctors[3],
      clinic: clinics['Royal Medical Clinic'],
      fee: 450,
    },
    {
      doctor: doctors[4],
      clinic: clinics['Future Medical Center'],
      fee: 300,
    },
    {
      doctor: doctors[5],
      clinic: clinics['Health Point Clinic'],
      fee: 400,
    },
    {
      doctor: doctors[6],
      clinic: clinics['Prime Care Center'],
      fee: 350,
    },
    {
      doctor: doctors[7],
      clinic: clinics['Alfa Medical Center'],
      fee: 450,
    },
    {
      doctor: doctors[8],
      clinic: clinics['Care Plus Clinic'],
      fee: 400,
    },
    {
      doctor: doctors[9],
      clinic: clinics['Life Medical Center'],
      fee: 300,
    },
    {
      doctor: doctors[10],
      clinic: clinics['Royal Medical Clinic'],
      fee: 350,
    },
    {
      doctor: doctors[11],
      clinic: clinics['Future Medical Center'],
      fee: 280,
    },
  ];

  for (const data of doctorClinicsData) {
    let doctorClinic = await doctorClinicRepo.findOne({
      where: {
        doctor: {
          id: data.doctor.id,
        },
        clinic: {
          id: data.clinic.id,
        },
      },
    });

    if (!doctorClinic) {
      doctorClinic = doctorClinicRepo.create({
        doctor: data.doctor,
        clinic: data.clinic,
        fee: data.fee,
        isActive: true,
      });
    } else {
      doctorClinic.fee = data.fee;
      doctorClinic.isActive = true;
    }

    await doctorClinicRepo.save(doctorClinic);
  }

  console.log('Doctors module seed completed successfully.');

  // =========================================================
  // 7. TEST USER
  // =========================================================

  let user = await userRepo.findOne({
    where: {
      userName: 'Ahmedomar',
    },
  });

  if (!user) {
    user = userRepo.create({
      userName: 'Ahmedomar',
    });

    user = await userRepo.save(user);
  }

  // =========================================================
  // 8. APPOINTMENT
  // =========================================================

  const saraDoctorClinic = await doctorClinicRepo.findOne({
    where: {
      doctor: {
        id: doctors[3].id,
      },
      clinic: {
        id: clinics['Nile Medical Centre'].id,
      },
    },
  });

  if (!saraDoctorClinic) {
    throw new Error(
      'Sara Mohamed + Nile Medical Centre DoctorClinic relation not found.',
    );
  }

  const appointmentDate = new Date();

  appointmentDate.setDate(appointmentDate.getDate() + 2);

  const appointmentDateString = appointmentDate
    .toISOString()
    .split('T')[0];

  let appointment = await appointmentRepo.findOne({
    where: {
      user: {
        id: user.id,
      },
      doctor: {
        id: doctors[3].id,
      },
      doctorClinic: {
        id: saraDoctorClinic.id,
      },
      startTime: '18:00',
      status: AppointmentStatus.CONFIRMED,
    },
  });

  if (!appointment) {
    appointment = appointmentRepo.create({
      user,
      doctor: doctors[3],
      doctorClinic: saraDoctorClinic,
      appointmentDate: appointmentDateString,
      startTime: '18:00',
      endTime: '18:30',
      status: AppointmentStatus.CONFIRMED,
    });
  } else {
    appointment.appointmentDate = appointmentDateString;
    appointment.endTime = '18:30';
    appointment.status = AppointmentStatus.CONFIRMED;
  }

  await appointmentRepo.save(appointment);

  console.log('Appointment seed completed successfully.');

    // =========================================================
  // 9. ARTICLES
  // =========================================================

  const articlesData = [
    {
      title: 'How to Keep Your Heart Healthy',
      description:
        'Learn simple daily habits that can help you maintain a healthy heart.',
      imageUrl: 'https://example.com/images/heart-health.jpg',
      isPublished: true,
    },
    {
      title: 'Healthy Food for a Healthy Life',
      description:
        'Discover simple and healthy food choices that can improve your daily lifestyle.',
      imageUrl: 'https://example.com/images/healthy-food.jpg',
      isPublished: true,
    },
    {
      title: 'Tips for Better Sleep',
      description:
        'Simple habits that can help you improve your sleep quality and feel more rested.',
      imageUrl: 'https://example.com/images/better-sleep.jpg',
      isPublished: true,
    },
    {
      title: 'Why Regular Exercise Matters',
      description:
        'Understand the benefits of regular physical activity for your body and mind.',
      imageUrl: 'https://example.com/images/exercise.jpg',
      isPublished: true,
    },
    {
      title: 'How to Manage Daily Stress',
      description:
        'Practical tips to help you manage stress and maintain a healthier lifestyle.',
      imageUrl: 'https://example.com/images/stress-management.jpg',
      isPublished: true,
    },
  ];

  for (const data of articlesData) {
    let article = await articleRepo.findOne({
      where: {
        title: data.title,
      },
    });

    if (!article) {
      article = articleRepo.create({
        title: data.title,
        description: data.description,
        imageUrl: data.imageUrl,
        isPublished: data.isPublished,
      });
    } else {
      article.description = data.description;
      article.imageUrl = data.imageUrl;
      isPublished: data.isPublished;
    }

    await articleRepo.save(article);
  }

  console.log('Articles seed completed successfully.');
}

// =========================================================
// RUN SEED
// =========================================================

async function runSeed() {
  try {
    await AppDataSource.initialize();

    await seedDoctorsModule(AppDataSource);

    await AppDataSource.destroy();

    console.log('Seed completed successfully.');
  } catch (error) {
    console.error('Seed failed:', error);

    if (AppDataSource.isInitialized) {
      await AppDataSource.destroy();
    }

    process.exit(1);
  }
}

runSeed();