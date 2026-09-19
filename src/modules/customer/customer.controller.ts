import { AuthGuard } from '@shared/guards';
import { Controller, UseGuards } from '@nestjs/common';
import { CustomerService } from './customer.service';

@Controller('customer')
@UseGuards(AuthGuard)
export class CustomerController {
  constructor(private readonly customerService: CustomerService) {}
}
