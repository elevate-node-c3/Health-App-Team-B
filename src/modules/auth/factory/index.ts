import { Injectable } from '@nestjs/common';
import { RegisterDto } from '../dto/register.dto';
import { Customer } from '../entities/auth.entity';

@Injectable()
export class AuthFactoryService {
  async createCustomer(registerDto: RegisterDto) {
    const customer = new Customer();
    customer.userName = registerDto.userName;
    customer.email = registerDto.email;
    customer.password = registerDto.password;
    customer.dob = new Date(registerDto.dob);
    customer.number = registerDto.number;
    customer.gender = registerDto.gender;
    return customer;
  }
}
