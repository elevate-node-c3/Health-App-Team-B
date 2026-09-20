import { RegisterDto } from '@modules/auth/dto';
import { Injectable } from '@nestjs/common';
import { User } from './user.entity';
import { UserRole } from '@common/enums';
import { generateOtpCode } from '@common/helpers';

@Injectable()
export class UsersFactory {
  createUser(registerDto: RegisterDto) {
    const user = new User();
    user.userName = registerDto.userName;
    user.email = registerDto.email;
    user.password = registerDto.password;
    user.dob = new Date(registerDto.dob);
    user.number = registerDto.number;
    user.gender = registerDto.gender;
    user.role = UserRole.CUSTOMER;
    user.isVerified = false;
    user.otp = generateOtpCode();
    user.otpExpiry = new Date(Date.now() + 5 * 60 * 1000); // OTP expires in 5 minutes
    return user;
  }
}
