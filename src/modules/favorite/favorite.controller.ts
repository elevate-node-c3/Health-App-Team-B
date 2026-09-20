import {Param,Controller,Delete,Get,Post , UseGuards} from '@nestjs/common';
import { User } from '@common/decorators';
import { FavoriteService } from './favorite.service';
import { FavoriteDto } from './dto/favorite.dto';
import { AuthGuard } from '@common';

AuthGuard
@Controller('favorites')
export class FavoriteController {
  constructor(
    private readonly favoriteService: FavoriteService,
  ) {}

  @UseGuards(AuthGuard)
  @Post(":doctorId")
  async create(  @Param() doctorId: FavoriteDto,@User('id') userId: string) {
    return await this.favoriteService.create( userId , doctorId );
  }

  @UseGuards(AuthGuard)
  @Delete(":doctorId")
  async delete( @Param() doctorId: FavoriteDto,@User('id') userId: string){
    return await this.favoriteService.delete( userId , doctorId )
  }


  @UseGuards(AuthGuard)
  @Get()
  async getAll(@User('id') userId: string){
    return await this.favoriteService.getAll( userId  )
  }


}