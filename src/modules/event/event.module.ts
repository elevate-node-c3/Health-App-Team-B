import { Module } from '@nestjs/common';
import { EventsPublisher } from './event.publisher';

@Module({
  providers: [EventsPublisher],
  exports: [EventsPublisher],
})
export class EventsModule {}