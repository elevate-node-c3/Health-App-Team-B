import { Controller, Patch, Body ,Get,Param,Delete, UseGuards } from '@nestjs/common';
import { CardService } from './card.service';
import { AuthGuard, Userdecorator } from '@common';
import { UpdateCardDto } from './DTOs/update.dto';

@Controller('cards')
export class CardsController {
  constructor(
    private readonly cardService: CardService,
  ) {}


  @UseGuards(AuthGuard)
  @Get()
  async getUserCards(@Userdecorator('id') userId: string) {
    return this.cardService.getUserCards(userId);
  }


  @UseGuards(AuthGuard)
  @Get(':cardId')
  async getCard(@Param('cardId') cardId: string,@Userdecorator('id') userId: string) {
    return this.cardService.getCard(cardId, userId);
  }


  @UseGuards(AuthGuard)
  @Delete(':cardId')
  async deleteCard( @Param('cardId') cardId: string, @Userdecorator('id') userId: string ) {
    return this.cardService.deleteCard(cardId, userId);
  }


  @UseGuards(AuthGuard)
  @Patch(':cardId')
  async updateCard(@Param('cardId') cardId: string,@Body() updateCardDto: UpdateCardDto,@Userdecorator('id') userId: string) {
    return this.cardService.updateCard(cardId,userId,updateCardDto);
  }



}