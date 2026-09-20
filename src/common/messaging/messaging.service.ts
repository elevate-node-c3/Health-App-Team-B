import { Inject, Injectable, OnModuleInit } from '@nestjs/common';
import { ClientProxy } from '@nestjs/microservices';

@Injectable()
export class RabbitMQService  {

  constructor(@Inject("FAVORITES-SERVICE") private client:ClientProxy){}


  emit(pattern: string, data: unknown) {
    return this.client.emit(pattern, data);
  }
}