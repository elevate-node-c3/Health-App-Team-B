import { ConflictException, Inject, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { FavoriteDto } from './dto/favorite.dto';
import {  Favorite } from '@database/models';
import { RabbitMQService } from '@common/messaging/messaging.service';
import { DoctorsService } from '@modules/doctors';
import { Injectable, NotFoundException } from '@nestjs/common';
import { randomUUID } from 'crypto';
import { Doctor } from '@modules/doctors';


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

    if (!doctor) throw new NotFoundException('Doctor not found');

    const isExist = await this.favoriteRepository.getOne({ userId, doctorId });

    if (isExist) throw new NotFoundException('Favorite already exists');

    const favorite = await this.favoriteRepository.create({ userId, doctorId });

    this.rabbitMQService.emit('doctor.favorited', {
      eventId: randomUUID(),
      userId,
      doctorId,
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
