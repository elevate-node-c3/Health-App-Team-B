import {
  Clinic,
  Doctor,
  DoctorClinic,
  Favorite,
  Specialty,
} from '@database/models';
import { AppointmentRepository } from '@database/models/appointment/appointment.repository';
import { ArticleRepository } from '@database/models/article/article.repository';
import { DoctorRepository } from '@database/models/doctor/doctor.repository';
import { FavoriteRepository } from '@database/models/favorits/Favorite.repository';
import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

@Injectable()
export class HomeService {
  constructor(
    @InjectRepository(Doctor)
    private readonly doctorRepository: Repository<Doctor>,

    @InjectRepository(DoctorClinic)
    private readonly doctorClinicRepository: Repository<DoctorClinic>,

    @InjectRepository(Clinic)
    private readonly clinicRepository: Repository<Clinic>,

    @InjectRepository(Specialty)
    private readonly specialtyRepository: Repository<Specialty>,

    private readonly favoriteRepository: FavoriteRepository,

    private readonly appointmentRepository: AppointmentRepository,

    private readonly articleRepository: ArticleRepository
  ) {}

  async getHome(user: any) {
    const [specialties, topDoctors,articles] = await Promise.all([
      this.getSpecialties(),
      this.getTopDoctors(),
      this.getArticles()
    ]);

    console.log({ user });

    const greeting = this.getGreeting(user);

    // Guest
    if (user?.isGuest) {
      return {
        greeting,
        specialties,
        topDoctors,
        articles
      };
    }

    // loged in ueer
    const [doctorsWithFavorite, appointment] = await Promise.all([
      this.addFavoritesToDoctors(topDoctors, user.id),
      this.appointmentRepository.getUpcomingAppointment(user.id),
    ]);

    return {
      greeting,
      specialties,
      topDoctors: doctorsWithFavorite,
      appointment,
      articles
    };
  }

  private getGreeting(user: any): string {
    const cairoTime = new Intl.DateTimeFormat('en-US', {
      timeZone: 'Africa/Cairo',
      hour: 'numeric',
      hour12: false,
    }).format(new Date());

    const hour = Number(cairoTime);

    if (hour >= 5 && hour < 12) {
      return user?.isGuest ? 'Good Morning' : `Good Morning, ${user.userName}`;
    }

    if (hour >= 12 && hour < 17) {
      return user?.isGuest
        ? 'Good Afternoon'
        : `Good Afternoon, ${user.userName}`;
    }

    return user?.isGuest ? 'Good Evening' : `Good Evening, ${user.userName}`;
  }

  private async addFavoritesToDoctors(doctors: any[], userId: string) {
    if (!doctors.length) {
      return doctors;
    }

    const doctorIds = doctors.map((doctor) => doctor.id);

    const favorites = await this.favoriteRepository.getByUserAndDoctors(
      userId,
      doctorIds,
    );

    const favoriteDoctorIds = new Set(
      favorites.map((favorite) => favorite.doctorId),
    );

    return doctors.map((doctor) => ({
      ...doctor,
      isFavorited: favoriteDoctorIds.has(doctor.id),
    }));
  }

  private async getSpecialties() {
    return this.specialtyRepository.find({
      where: {
        isActive: true,
      },
      select: {
        id: true,
        name: true,
        iconUrl: true,
      },
    });
  }

  private async getTopDoctors() {
    const doctors = await this.doctorRepository
      .createQueryBuilder('doctor')

      .leftJoinAndSelect('doctor.specialty', 'specialty')

      .innerJoinAndSelect(
        'doctor.doctorClinics',
        'doctorClinic',
        'doctorClinic.isActive = :active',
        { active: true },
      )

      .innerJoinAndSelect(
        'doctorClinic.clinic',
        'clinic',
        'clinic.isActive = :active',
        { active: true },
      )

      .leftJoinAndSelect('clinic.city', 'city')

      .leftJoinAndSelect('clinic.governorate', 'governorate')

      .where('doctor.isActive = :active', {
        active: true,
      })

      .orderBy('doctor.ratingAvg', 'DESC')

      .addOrderBy('doctor.patientsCount', 'DESC')

      .addOrderBy('doctor.id', 'ASC')

      .take(10)

      .getMany();

    // return doctors;
    return doctors.map((doctor) => {
      const doctorClinic = doctor.doctorClinics[0];

      return {
        id: doctor.id,
        name: doctor.fullName,
        photoUrl: doctor.photoUrl,
        title: doctor.title,

        specialty: {
          id: doctor.specialty.id,
          name: doctor.specialty.name,
        },

        rating: Number(doctor.ratingAvg),

        fee: Number(doctorClinic.fee),

        clinic: {
          id: doctorClinic.clinic.id,
          name: doctorClinic.clinic.name,
          area: doctorClinic.clinic.city.name,
        },
      };
    });
  }

  private async getArticles() {
    return this.articleRepository.getAll(
      { isPublished: true},
      {
        select:{
          id:true,
          title:true,
          description:true,
          imageUrl:true
        },
        order:{
          createdAt:'DESC'
        }
           
      }
    )
  }
}
