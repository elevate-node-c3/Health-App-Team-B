import { Injectable, UnauthorizedException, NotFoundException, ConflictException } from '@nestjs/common';
import * as bcrypt from 'bcrypt';
import { UserRepository } from '@models/common/user.repository';
import { TokenService } from '@modules/token/token.service';
import { Customer, CustomerRepository } from '@models/index';
import { sendMail } from '@common/helpers';

type Meta = { userAgent?: string; ip?: string };

@Injectable()
export class AuthService {
  constructor(
    private readonly users: UserRepository,
    private readonly customerRepository: CustomerRepository,
    private readonly tokens: TokenService,
  ) {}

  
  async register(customer: Customer) {
    const customerExist = await this.customerRepository.getOne({
      email: customer.email,
    });

    if (customerExist) {
      throw new ConflictException('User already exists');
    }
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

  async validateUser(email: string, password: string) {
    const user = await this.users.getOne({ email });
    if (!user || !(await bcrypt.compare(password, user.password))) {
      throw new UnauthorizedException('Invalid credentials');
    }
    return user;
  }

  async login(email: string, password: string) {
    const user = await this.validateUser(email, password);
    const refreshToken = await this.tokens.generateRefreshToken(user.id);
    return { accessToken: this.issueAccessToken(user), refreshToken };
  }

  async refresh(rawRefreshToken: string) {
    const { userId, newRawToken } = await this.tokens.rotateRefreshToken(rawRefreshToken);
    const user = await this.users.getOne({ id: userId });
    if (!user) throw new NotFoundException('User not found');
    return { accessToken: this.issueAccessToken(user), refreshToken: newRawToken };
  }

  async logout(rawRefreshToken: string) {
    await this.tokens.revokeRefreshToken(rawRefreshToken);
  }

  async resetPassword(userId: string, newPassword: string) {
    await this.users.updateOne({ id: userId }, { password: await bcrypt.hash(newPassword, 10) });
    await this.tokens.revokeAllForUser(userId);
  }



}