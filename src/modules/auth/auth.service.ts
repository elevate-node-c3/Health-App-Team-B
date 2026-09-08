import { Injectable, UnauthorizedException, NotFoundException, ConflictException } from '@nestjs/common';
import * as bcrypt from 'bcrypt';
import { UserRepository } from '@models/common/user.repository';
import { TokenService } from '@modules/token/token.service';
import { Customer, CustomerRepository } from '@models/index';
import { sendMail } from '@common/helpers';


@Injectable()
export class AuthService {
  constructor(
    private readonly userRepository: UserRepository,
    private readonly customerRepository: CustomerRepository,
    private readonly tokens: TokenService,
  ) {}
  

  async login(identifier: string, password: string) {
    const user = await this.validateUser(identifier, password);
    const refreshToken = await this.tokens.generateRefreshToken(user.id);
    return { accessToken: this.issueAccessToken(user), refreshToken };
  }

  
  async register(customer: Customer) {
    const customerExist = await this.customerRepository.getOne({
      email: customer.email,
    });

    if (customerExist) {
      throw new ConflictException('User already exists');
    }

    customer.password = await bcrypt.hash(customer.password, 10);

    const createdCustomer = await this.customerRepository.create(customer);

    await sendMail({
      to: customer.email,
      subject: 'Verify your email',
      text: `Your OTP is ${customer.otp}. It will expire in 5 minutes.`,
    });
    const { password, otp, otpExpiry, ...customerObj } = JSON.parse(
      JSON.stringify(createdCustomer),
    );
    
    return customerObj as Customer;
  }

  

  private issueAccessToken(user: { id: string; role: string; email: string }) {
    return this.tokens.generateAccessToken({ id: user.id, role: user.role, email: user.email });
  }


  
  async validateUser(identifier: string, password: string) {
    const isEmail = identifier.includes('@');

    const user = isEmail
      ? await this.userRepository.getOne({ email: identifier })
      : await this.userRepository.getOne({ number: identifier });

      if (!user || !(await bcrypt.compare(password, user.password))) {
        throw new UnauthorizedException('Invalid credentials');
      }

      return user;
  }



  async refresh(rawRefreshToken: string) {
    const { userId, newRawToken } = await this.tokens.rotateRefreshToken(rawRefreshToken);
    const user = await this.userRepository.getOne({ id: userId });
    if (!user) throw new NotFoundException('User not found');
    return { accessToken: this.issueAccessToken(user), refreshToken: newRawToken };
  }



}