// import { DataSource } from 'typeorm';

// import { DoctorClinic } from '../../../database/models/doctorClinic/doctoClinic.entity';

// import { AppDataSource } from '../data-source';
// import { Doctor } from '@modules/doctors/doctor.entity';
// import { Clinic } from '@modules/clinics/clinic.entity';
// import { DoctorSpecialization, DoctorTitle, PlaceType, UserGender } from '@common/enums';

// export async function seedDoctorsModule(dataSource: DataSource): Promise<void> {
//   const doctorRepo = dataSource.getRepository(Doctor);
//   const clinicRepo = dataSource.getRepository(Clinic);
//   const doctorClinicRepo = dataSource.getRepository(DoctorClinic);

//   /*
//    * =====================================================
//    * CLINICS
//    * =====================================================
//    */

//   const clinicsData = [
//     {
//       name: 'Nile Medical Centre',
//       placeType: PlaceType.CENTRE,
//       clinicLocations: [
//         {
//           governorate: 'Cairo',
//           city: 'Nasr City',
//         },
//       ],
//       address: '12 Abbas El Akkad St., Nasr City, Cairo',
//     },

//     {
//       name: 'Alexandria Medical Clinic',
//       placeType: PlaceType.CLINIC,
//       clinicLocations: [
//         {
//           governorate: 'Alexandria',
//           city: 'Kafr Abdo',
//         },
//         {
//           governorate: 'Alexandria',
//           city: 'Smouha',
//         },
//       ],
//       address: '25 Ahmed Shawky St., Kafr Abdo, Alexandria',
//     },

//     {
//       name: 'Cairo Specialist Hospital',
//       placeType: PlaceType.HOSPITAL,
//       clinicLocations: [
//         {
//           governorate: 'Cairo',
//           city: 'Heliopolis',
//         },
//       ],
//       address: '45 El Merghany St., Heliopolis, Cairo',
//     },

//     {
//       name: 'Giza Medical Centre',
//       placeType: PlaceType.CENTRE,
//       clinicLocations: [
//         {
//           governorate: 'Giza',
//           city: 'Mohandessin',
//         },
//         {
//           governorate: 'Giza',
//           city: 'Dokki',
//         },
//       ],
//       address: '18 Gameat El Dowal St., Mohandessin, Giza',
//     },

//     {
//       name: 'Mansoura Care Clinic',
//       placeType: PlaceType.CLINIC,
//       clinicLocations: [
//         {
//           governorate: 'Dakahlia',
//           city: 'Mansoura',
//         },
//       ],
//       address: '10 El Gomhoria St., Mansoura',
//     },

//     {
//       name: 'Tanta Medical Hospital',
//       placeType: PlaceType.HOSPITAL,
//       clinicLocations: [
//         {
//           governorate: 'Gharbia',
//           city: 'Tanta',
//         },
//       ],
//       address: '30 El Bahr St., Tanta',
//     },

//     {
//       name: 'Zagazig Specialist Centre',
//       placeType: PlaceType.CENTRE,
//       clinicLocations: [
//         {
//           governorate: 'Sharqia',
//           city: 'Zagazig',
//         },
//       ],
//       address: '15 Saad Zaghloul St., Zagazig',
//     },

//     {
//       name: 'Hurghada Medical Clinic',
//       placeType: PlaceType.CLINIC,
//       clinicLocations: [
//         {
//           governorate: 'Red Sea',
//           city: 'Hurghada',
//         },
//       ],
//       address: '8 Sheraton Road, Hurghada',
//     },
//   ];

//   const clinics: Clinic[] = [];

//   for (const clinicData of clinicsData) {
//     const clinic = clinicRepo.create({
//       name: clinicData.name,
//       placeType: clinicData.placeType,
//       clinicLocations: clinicData.clinicLocations,
//       address: clinicData.address,
//       gps: null,
//       isActive: true,
//     });

//     clinics.push(await clinicRepo.save(clinic));
//   }

//   /*
//    * =====================================================
//    * DOCTORS
//    * =====================================================
//    */

//   const firstNames = ['Ahmed', 'Mohamed', 'Omar', 'Youssef', 'Mahmoud', 'Karim', 'Amr', 'Hassan', 'Mostafa', 'Khaled'];

//   const lastNames = ['Samir', 'Hassan', 'Ali', 'Ibrahim', 'Mahmoud'];

//   const specializations = [
//     DoctorSpecialization.CARDIOLOGY,
//     DoctorSpecialization.DERMATOLOGY,
//     DoctorSpecialization.PEDIATRICS,
//     DoctorSpecialization.NEUROLOGY,
//     DoctorSpecialization.ORTHOPEDIC_SURGERY,
//     DoctorSpecialization.GASTROENTEROLOGY,
//     DoctorSpecialization.ENDOCRINOLOGY,
//     DoctorSpecialization.UROLOGY,
//     DoctorSpecialization.OPHTHALMOLOGY,
//     DoctorSpecialization.PSYCHIATRY,
//   ];

//   const titles = [DoctorTitle.CONSULTANT, DoctorTitle.SPECIALIST, DoctorTitle.PROFESSOR];

//   const doctors: Doctor[] = [];

//   for (let i = 0; i < 50; i++) {
//     const doctor = doctorRepo.create({
//       fullName: `${firstNames[i % firstNames.length]} ${lastNames[Math.floor(i / firstNames.length)]}`,

//       title: titles[i % titles.length],

//       gender: i % 2 === 0 ? UserGender.MALE : UserGender.FEMALE,

//       specialization: specializations[i % specializations.length],

//       university: i % 2 === 0 ? 'Cairo University' : 'Alexandria University',

//       yearsExperience: 3 + (i % 18),

//       patientsCount: 500 + i * 125,

//       bio: 'Experienced medical professional providing high-quality patient care.',

//       ratingAvg: Number((3.5 + (i % 16) * 0.1).toFixed(2)),

//       ratingCount: 20 + i * 7,
//     });

//     doctors.push(await doctorRepo.save(doctor));
//   }

//   /*
//    * =====================================================
//    * DOCTOR - CLINIC RELATIONSHIPS
//    * =====================================================
//    *
//    * Every doctor is associated with one of the
//    * 8 clinics.
//    */

//   for (let i = 0; i < doctors.length; i++) {
//     const doctor = doctors[i];

//     const clinic = clinics[i % clinics.length];

//     const doctorClinic = doctorClinicRepo.create({
//       doctor,
//       clinic,

//       fee: 250 + (i % 10) * 50,

//       isActive: true,
//     });

//     await doctorClinicRepo.save(doctorClinic);
//   }

//   console.log('Doctors module seed completed.');
//   console.log(`Doctors: ${doctors.length}`);
//   console.log(`Clinics: ${clinics.length}`);
//   console.log(`Doctor-Clinic relationships: ${doctors.length}`);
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


import { DataSource } from 'typeorm';

import { AppDataSource } from '../data-source';

import { Doctor } from '@modules/doctors/doctor.entity';
import { Clinic } from '@modules/clinics/clinic.entity';

import { DoctorClinic } from '../../../database/models/doctorClinic/doctoClinic.entity';

import {
  DayOfWeek,
  DoctorClinicWorkingHour,
} from '@database/models/DoctorClinicWorkingHour/DoctorClinicWorkingHour/DoctorClinicWorkingHour.entity';


import {
  AppointmentStatus,
  DoctorSpecialization,
  DoctorTitle,
  PlaceType,
  UserGender,
} from '@common/enums';
import { Appointment } from '@modules/appointments/appointment.entity';

export async function seedDoctorsModule(
  dataSource: DataSource,
): Promise<void> {
  /*
   * =====================================================
   * REPOSITORIES
   * =====================================================
   */

  const doctorRepo = dataSource.getRepository(Doctor);

  const clinicRepo = dataSource.getRepository(Clinic);

  const doctorClinicRepo = dataSource.getRepository(DoctorClinic);

  const workingHourRepo =
    dataSource.getRepository(DoctorClinicWorkingHour);

  const appointmentRepo =
    dataSource.getRepository(Appointment);

  /*
   * =====================================================
   * USER
   * =====================================================
   *
   * This user already exists in the database.
   * We will use this user when creating appointments.
   */

  const USER_ID = '2130aa2e-dffc-41b8-9d3c-c689e4d152d9';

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
          ? UserGender.MALE
          : UserGender.FEMALE,

      specialization:
        specializations[i % specializations.length],

      university:
        i % 2 === 0
          ? 'Cairo University'
          : 'Alexandria University',

      yearsExperience: 3 + (i % 18),

      patientsCount: 500 + i * 125,

      bio:
        'Experienced medical professional providing high-quality patient care.',

      ratingAvg: Number(
        (3.5 + (i % 16) * 0.1).toFixed(2),
      ),

      ratingCount: 20 + i * 7,

      isActive: true,
    });

    doctors.push(await doctorRepo.save(doctor));
  }

  /*
   * =====================================================
   * DOCTOR - CLINIC RELATIONSHIPS
   * =====================================================
   *
   * Every doctor will have 3 clinics.
   *
   * Therefore:
   *
   * 50 Doctors
   * ×
   * 3 Clinics
   * =
   * 150 DoctorClinic records
   */

  const doctorClinics: DoctorClinic[] = [];

  for (let i = 0; i < doctors.length; i++) {
    const doctor = doctors[i];

    for (let j = 0; j < 3; j++) {
      const clinic =
        clinics[(i + j) % clinics.length];

      const doctorClinic = doctorClinicRepo.create({
        doctor,
        clinic,

        /*
         * The fee belongs to DoctorClinic,
         * not Doctor.
         *
         * This means the same doctor can have
         * a different fee at each clinic.
         */
        fee: 250 + ((i + j) % 10) * 50,

        isActive: true,

        /*
         * Every generated slot will be 30 minutes.
         */
        slotDuration: 30,
      });

      doctorClinics.push(
        await doctorClinicRepo.save(doctorClinic),
      );
    }
  }

  /*
   * =====================================================
   * WORKING HOURS
   * =====================================================
   *
   * Each DoctorClinic gets a different schedule
   * depending on which clinic it is.
   *
   * j = 0
   * Monday    09:00 -> 13:00
   * Wednesday 09:00 -> 13:00
   * Thursday  10:00 -> 14:00
   *
   * j = 1
   * Tuesday   14:00 -> 18:00
   * Thursday  14:00 -> 18:00
   * Saturday  10:00 -> 14:00
   *
   * j = 2
   * Sunday    10:00 -> 14:00
   * Monday    15:00 -> 19:00
   * Wednesday 15:00 -> 19:00
   */

  const workingHourTemplates = [
    [
      {
        dayOfWeek: DayOfWeek.MONDAY,
        startTime: '09:00',
        endTime: '13:00',
      },
      {
        dayOfWeek: DayOfWeek.WEDNESDAY,
        startTime: '09:00',
        endTime: '13:00',
      },
      {
        dayOfWeek: DayOfWeek.THURSDAY,
        startTime: '10:00',
        endTime: '14:00',
      },
    ],

    [
      {
        dayOfWeek: DayOfWeek.TUESDAY,
        startTime: '14:00',
        endTime: '18:00',
      },
      {
        dayOfWeek: DayOfWeek.THURSDAY,
        startTime: '14:00',
        endTime: '18:00',
      },
      {
        dayOfWeek: DayOfWeek.SATURDAY,
        startTime: '10:00',
        endTime: '14:00',
      },
    ],

    [
      {
        dayOfWeek: DayOfWeek.SUNDAY,
        startTime: '10:00',
        endTime: '14:00',
      },
      {
        dayOfWeek: DayOfWeek.MONDAY,
        startTime: '15:00',
        endTime: '19:00',
      },
      {
        dayOfWeek: DayOfWeek.WEDNESDAY,
        startTime: '15:00',
        endTime: '19:00',
      },
    ],
  ];

  let workingHoursCount = 0;

  for (let i = 0; i < doctorClinics.length; i++) {
    /*
     * Every 3 DoctorClinics belong to the same doctor.
     *
     * Example:
     *
     * doctorClinics 0,1,2  -> Doctor 1
     * doctorClinics 3,4,5  -> Doctor 2
     */

    const clinicIndex = i % 3;

    const template =
      workingHourTemplates[clinicIndex];

    for (const workingHourData of template) {
      const workingHour =
        workingHourRepo.create({
          ...workingHourData,
          doctorClinic: doctorClinics[i],
        });

      await workingHourRepo.save(workingHour);

      workingHoursCount++;
    }
  }

  /*
   * =====================================================
   * APPOINTMENTS
   * =====================================================
   *
   * We will create a few appointments for ONE user.
   *
   * User ID:
   * 2130aa2e-dffc-41b8-9d3c-c689e4d152d9
   *
   * These appointments will make some availability
   * slots "taken".
   */

  /*
   * We use the first DoctorClinic.
   *
   * Its working hours are:
   *
   * Monday    09:00 -> 13:00
   * Wednesday 09:00 -> 13:00
   * Thursday  10:00 -> 14:00
   */

  const targetDoctorClinic = doctorClinics[0];

  /*
   * Find the next Monday from today.
   *
   * This prevents the appointments from becoming
   * old/past immediately after the seed is created.
   */

  const today = new Date();

  const nextMonday = new Date(today);

  const currentDay = nextMonday.getDay();

  const daysUntilMonday =
    currentDay === 0
      ? 1
      : 8 - currentDay;

  nextMonday.setDate(
    nextMonday.getDate() + daysUntilMonday,
  );

  const appointmentDate =
    nextMonday.toISOString().split('T')[0];

  /*
   * Appointment #1
   *
   * 09:30 -> 10:00
   */

const appointment1 = appointmentRepo.create({
  user: {
    id: USER_ID,
  } as any,

  doctor: targetDoctorClinic.doctor,

  doctorClinic: targetDoctorClinic,

  appointmentDate,

  startTime: '09:30',

  endTime: '10:00',

  startsAt: new Date(`${appointmentDate}T09:30:00+03:00`),

  endsAt: new Date(`${appointmentDate}T10:00:00+03:00`),

  status: AppointmentStatus.CONFIRMED,
});

  await appointmentRepo.save(appointment1);

  /*
   * Appointment #2
   *
   * 10:30 -> 11:00
   */

const appointment2 = appointmentRepo.create({
  user: {
    id: USER_ID,
  } as any,

  doctor: targetDoctorClinic.doctor,

  doctorClinic: targetDoctorClinic,

  appointmentDate,

  startTime: '10:30',

  endTime: '11:00',

  startsAt: new Date(`${appointmentDate}T10:30:00+03:00`),

  endsAt: new Date(`${appointmentDate}T11:00:00+03:00`),

  status: AppointmentStatus.CONFIRMED,
});

  await appointmentRepo.save(appointment2);

  /*
   * =====================================================
   * RESULT
   * =====================================================
   */

  console.log('');
  console.log('========================================');
  console.log('Doctors module seed completed.');
  console.log('========================================');

  console.log(`Doctors: ${doctors.length}`);

  console.log(`Clinics: ${clinics.length}`);

  console.log(
    `Doctor-Clinic relationships: ${doctorClinics.length}`,
  );

  console.log(
    `Working hours: ${workingHoursCount}`,
  );

  console.log('Appointments: 2');

  console.log(
    `Appointment date: ${appointmentDate}`,
  );

  console.log(
    '========================================',
  );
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
