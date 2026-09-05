import { Module } from '@nestjs/common';
import { CustomerService } from './customer.service';
import { CustomerController } from './customer.controller';
import { UserRepositoriesModule } from '@shared/modules';
@Module({
  imports: [UserRepositoriesModule ],
  controllers: [CustomerController],
  providers: [CustomerService],
})
export class CustomerModule {}
