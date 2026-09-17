import {  ConflictException,Injectable,NotFoundException,} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { FavoriteDto } from './dto/favorite.dto';
import { Doctor, Favorite } from '@database/models';

@Injectable()
export class FavoriteService {
  constructor(
    @InjectRepository(Favorite)
    private readonly favoriteRepository: Repository<Favorite>,

    @InjectRepository(Doctor)
    private readonly doctorRepository: Repository<Doctor>,
  ) {}





  async create(userId: string, doctorDto: FavoriteDto) {

    const { doctorId } = doctorDto;
    const doctor = await this.doctorRepository.findOne({where: { id: doctorId }});

    if (!doctor) {
      throw new NotFoundException('Doctor not found');
    }

    const isExist = await this.favoriteRepository.findOne({
      where: {
        userId,
        doctorId,
      },
    });

    if (isExist) {
      throw new ConflictException(
        'This doctor is already in your favorites list',
      );
    }

    const favorite = this.favoriteRepository.create({
      userId,
      doctorId,
    });

    return await this.favoriteRepository.save(favorite);
  }


  async delete(userId:string ,  doctorDto: FavoriteDto ){

    const { doctorId } = doctorDto;

    const isExist = await this.favoriteRepository.findOne({
      where: {
        userId,
        doctorId,
      },
    });

    if (!isExist) {
      throw new NotFoundException('Doctor is not in your favorites list');
    }

    await this.favoriteRepository.remove(isExist)


  }


  async getAll(userId: string) {


    const allFavoritesOfUser = await this.favoriteRepository.find({
      where:{userId},
      relations: { doctor:true}
    })


    return allFavoritesOfUser

  }

}

