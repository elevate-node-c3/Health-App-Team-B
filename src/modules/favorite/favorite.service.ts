import { RabbitMQService } from '../../infrastructure/messaging/messaging.service';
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
    private readonly rabbitMQService: RabbitMQService,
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

    const deleted = await this.favoriteRepository.deleteByUserAndDoctor(userId, doctorId);
    if (!deleted) throw new NotFoundException('Favorite not found');


    return this.favoriteRepository.findMany(
      { user: { id: userId } },
      { relations: { doctor: true } },
    );
  }

  async delete(userId: string, doctorDto: FavoriteDto) {
    const { doctorId } = doctorDto;

    const isExist = await this.favoriteRepository.getOne({
      userId,
      doctorId,
    });

    if (!isExist) throw new NotFoundException('Favorite not found');

    await this.favoriteRepository.deleteByUserAndDoctor(userId, doctorId);

    this.rabbitMQService.emit('doctor.unfavorited', {
      eventId: randomUUID(),
      userId,
      doctorId,
    });
  }

  async getAll(userId: string) {
    return this.favoriteRepository.findMany({ userId }, { relations: { doctor: true } });
  }
}
