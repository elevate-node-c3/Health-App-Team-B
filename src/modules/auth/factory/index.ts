import { Injectable } from '@nestjs/common';
import { RegisterDTO } from '../dto/register.dto';
import { Customer } from '../entities/auth.entity';

@Injectable()
export class AuthFactoryService {
  async createCustomer(registerDTO: RegisterDTO) {
    const customer = new Customer();
    customer.userName = registerDTO.userName;
    customer.email = registerDTO.email;
    customer.password = registerDTO.password;
    customer.dob = new Date(registerDTO.dob);
    customer.number = registerDTO.number;
    customer.gender = registerDTO.gender;
    return customer;
  }
}
