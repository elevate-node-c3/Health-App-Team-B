import { NotificationService } from '../../infrastructure/messaging/notification.service';
import { DoctorsService } from '@modules/doctors';
import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { randomUUID } from 'crypto';
import { FavoriteDto } from './dto/favorite.dto';
import { FavoriteRepository } from './Favorite.repository';

@Injectable()
export class FavoriteService {
  constructor(
    private readonly favoriteRepository: FavoriteRepository,
    private readonly doctorsService: DoctorsService,
    private readonly notificationService: NotificationService,
  ) {}

  async create(userId: string, doctorDto: FavoriteDto) {
    const { doctorId } = doctorDto;
    const doctor = await this.doctorsService.findOneById(doctorId);

    const isExist = await this.favoriteRepository.getOne({
      user: { id: userId },
      doctor: { id: doctor.id },
    });

    if (isExist) throw new ConflictException('Favorite already exists');

    const favorite = await this.favoriteRepository.create({
      user: { id: userId },
      doctor: { id: doctorId },
    });

    void this.notificationService
      .emit('doctor.favorited', {
        eventId: randomUUID(),
        userId,
        doctorId,
      })
      .catch((error) => {
        console.error('Failed to publish doctor.favorited event', error);
      });

    return favorite;
  }

  async delete(userId: string, doctorDto: FavoriteDto) {
    const { doctorId } = doctorDto;

    const isExist = await this.favoriteRepository.getOne({
      userId,
      doctorId,
    });

    if (!isExist) throw new NotFoundException('Favorite not found');

    await this.favoriteRepository.deleteByUserAndDoctor(userId, doctorId);

    void this.notificationService
      .emit('doctor.unfavorited', {
        eventId: randomUUID(),
        userId,
        doctorId,
      })
      .catch((error) => {
        console.error('Failed to publish doctor.unfavorited event', error);
      });
  }

  async getAll(userId: string) {
    return this.favoriteRepository.findMany({ userId }, { relations: { doctor: true } });
  }
}
