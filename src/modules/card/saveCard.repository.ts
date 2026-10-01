import { InjectRepository } from '@nestjs/typeorm';
import { Injectable } from '@nestjs/common';
import { Repository } from 'typeorm';
import { BaseRepository } from '@shared/repositories';
import { SavedCard } from './saveCard.entity';
import { cardDto } from '@modules/card/DTOs/card.dto';
import { UpdateCardDto } from './DTOs/update.dto';


@Injectable()
export class SavedCardRepository extends BaseRepository<SavedCard> {
  constructor(@InjectRepository(SavedCard) private readonly SavedCardRepo: Repository<SavedCard>) {
    super(SavedCardRepo);
  }

  createNewCard(card: cardDto  , paymentMethodId:string , userId:string){
    return this.SavedCardRepo.create({userId,gatewayToken:paymentMethodId,...card})
  }

  async updateStatusOfCards(cardId: string, userId: string ) {
    await this.SavedCardRepo.update(
      { userId },
      { isDefault: false },
    );

    await this.SavedCardRepo.update(
      { id: cardId, userId },
      { isDefault: true },
    );
  }

  async getUserCards(userId: string) {
    return this.SavedCardRepo.find({
      where: { userId },
    });
  }

  async getCard(cardId: string, userId: string) {
    return this.SavedCardRepo.findOne({
      where: {
        id: cardId,
        userId,
      },
    });
  }

  async deleteCard(cardId: string, userId: string) {
  return this.SavedCardRepo.delete({
    id: cardId,
    userId,
  });
  }
  
  async updateCard(cardId: string,userId: string,updateCardDto: UpdateCardDto) {
  return this.SavedCardRepo.update(
    { id: cardId, userId },
    {
      holderName: updateCardDto.holderName,
      expiryMonth: updateCardDto.expiryMonth,
      expiryYear: updateCardDto.expiryYear,
    },
  );
  }

  async getCardByGatewayToken(gatewayToken: string,userId: string) {
    return this.SavedCardRepo.findOne({
      where: {
        gatewayToken,
        userId,
      },
    });
  }



}