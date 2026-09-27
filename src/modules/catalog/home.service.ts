import { DoctorSpecialization } from '@common/enums';
import { ArticleService } from '@modules/clinics/article.service';
import { DoctorsService } from '@modules/doctors';

import { Injectable } from '@nestjs/common';

@Injectable()
export class HomeService {
  constructor(
    private readonly articleService: ArticleService,
    private readonly doctorService: DoctorsService,
) {}

  async getHome(user: any) {
    const [ topDoctors,articles] = await Promise.all([
      this.doctorService.getTopDoctors(),
      this.articleService.getArticles()
    ]);

     const doctorSpecialization = Object.values(DoctorSpecialization); // your enum name here

    const greeting = this.getGreeting(user);

    // Guest
    if (user?.isGuest) {
      return {
        greeting,
        doctorSpecialization,
        topDoctors,
        articles
      };
    }

    // loged in ueer
    const [doctorsWithFavorite, appointment] = await Promise.all([
      this.doctorService.getTopDoctors(),
      this.doctorService.getUpcomingAppointment(user.id),
    ]);

    return {
      greeting,
      doctorSpecialization,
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


  //   private async addFavoritesToDoctors(doctors: any[], userId: string) {
  //   if (!doctors.length) {
  //     return doctors;
  //   }

  //   const doctorIds = doctors.map((doctor) => doctor.id);

  //   const favorites = await this.favoriteRepository.getByUserAndDoctors(
  //     userId,
  //     doctorIds,
  //   );

  //   const favoriteDoctorIds = new Set(
  //     favorites.map((favorite) => favorite.doctorId),
  //   );

  //   return doctors.map((doctor) => ({
  //     ...doctor,
  //     isFavorited: favoriteDoctorIds.has(doctor.id),
  //   }));
  // }







}
