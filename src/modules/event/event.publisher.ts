import { Injectable } from '@nestjs/common';
import { EventEmitter2 } from '@nestjs/event-emitter';

@Injectable()
export class EventsPublisher {
  constructor(private readonly emitter: EventEmitter2) {}

  publish(eventName: string, payload: unknown): void {
    this.emitter.emit(eventName, payload);
  }
}