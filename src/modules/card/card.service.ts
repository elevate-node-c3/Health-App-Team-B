import { SavedCardRepository } from '@modules/card/saveCard.repository';
import {  Injectable } from '@nestjs/common';
import { cardDto } from './DTOs/card.dto';
import { UpdateCardDto } from './DTOs/update.dto';


@Injectable()
export class CardService {

  constructor(
    private readonly savedCardRepository:SavedCardRepository,

  ){}



  async createNewCard(card: cardDto  , paymentMethodId:string , userId:string) {
    return this.savedCardRepository.createNewCard(card , paymentMethodId , userId)
  }

  async defaultCard(cardId:string , userId:string){
    await this.savedCardRepository.updateStatusOfCards(cardId , userId)
  }

  async getUserCards(userId: string) {
    return this.savedCardRepository.getUserCards(userId);
  }   

  async getCard(cardId: string, userId: string) {
    return this.savedCardRepository.getCard(cardId, userId);
  }

  async deleteCard(cardId: string, userId: string) {
    return this.savedCardRepository.deleteCard(cardId, userId);
  }

  async updateCard(cardId: string,userId: string,updateCardDto: UpdateCardDto) {
    return this.savedCardRepository.updateCard(cardId,userId,updateCardDto);
  }


  async getCardByGatewayToken(gatewayToken: string,userId: string) {
    return this.savedCardRepository.getCardByGatewayToken(gatewayToken,userId);
  }
  

}


