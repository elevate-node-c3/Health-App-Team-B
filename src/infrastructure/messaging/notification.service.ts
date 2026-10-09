import { Inject, Injectable } from '@nestjs/common';
import { ClientProxy } from '@nestjs/microservices';
import { firstValueFrom } from 'rxjs';

@Injectable()
export class NotificationService {
  constructor(@Inject('NOTIFICATION-SERVICE') private client: ClientProxy) {}

  emit(pattern: string, data: unknown) {
    return firstValueFrom(this.client.emit(pattern, data));
  }
}