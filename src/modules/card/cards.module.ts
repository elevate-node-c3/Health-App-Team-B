import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { CardService } from './card.service';
import { SavedCardRepository } from './saveCard.repository';
import { SavedCard } from './saveCard.entity';
import { CardsController } from './cards.controller';






@Module({
  imports: [
    TypeOrmModule.forFeature([SavedCard]),
  ],
  controllers: [CardsController],
  providers: [
    CardService,
    SavedCardRepository,
  ],
  exports: [
    CardService,
    SavedCardRepository
  ],
})
export class CardsModule {}