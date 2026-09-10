import { Injectable, UnauthorizedException, NotFoundException, ConflictException } from '@nestjs/common';
import * as bcrypt from 'bcrypt';
import { UserRepository } from '@models/common/user.repository';
import { TokenService } from '@modules/token/token.service';
import { Customer, CustomerRepository } from '@models/index';
import { generateOtpCode, sendMail } from '@common/helpers';
import { ResetPasswordDTO } from './dto/resetPassword.dto';
import { ForgetPasswordDTO } from './dto/forgetPassword.dto';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { GuestSessionRepository } from '@models/index';
import { GuestSessionStartedEvent } from './events/guest-session-started.event';
import { SessionCreatedEvent } from './events/session-created.event';
import { SessionEndedEvent } from './events/session-ended.event';
import { MESSAGE } from '@common/constant';
import { OTPpurpose } from '@common/constant/otp.constant';
import { Throttle } from '@nestjs/throttler';
import { SendOtpDTO } from './dto/sendOTP.dto';

@Injectable()
export class AuthService {
  constructor(
    private readonly userRepository: UserRepository,
    private readonly customerRepository: CustomerRepository,
    private readonly tokens: TokenService,
    private readonly guestSessionRepository: GuestSessionRepository,
    private readonly eventEmitter: EventEmitter2,
  ) {}

  async startGuestSession(deviceId: string) {
    let guest = await this.guestSessionRepository.getOne({ deviceId });

    if (!guest) {
      guest = await this.guestSessionRepository.create({ deviceId });
    }

    this.eventEmitter.emit(
      'guest.session.started',
      new GuestSessionStartedEvent(guest.id, guest.deviceId),
    );

    return {
      guestId: guest.id,
      deviceId: guest.deviceId,
    };
  }

  async login(identifier: string, password: string) {
    const user = await this.validateUser(identifier, password);
    if (!user) throw new UnauthorizedException('Invalid credentials');
    if (!user.isVerified) throw new UnauthorizedException('Please verify your email before logging in');
   
    const refreshToken = await this.tokens.generateRefreshToken(user.id);
    this.eventEmitter.emit('session.created', new SessionCreatedEvent(user.id));
    const accessToken = this.issueAccessToken(user);
    return { accessToken, refreshToken };
  }

  async register(customer: Customer) {
    const customerExist = await this.customerRepository.getOne([
      { email: customer.email },
      { number: customer.number },
    ]);  

    if (customerExist) {
      throw new ConflictException('User already exists');
    }

    customer.password = await bcrypt.hash(customer.password, 10);
    customer.isVerified = false;

    const createdCustomer = await this.customerRepository.create(customer);

    const otp = generateOtpCode();
    createdCustomer.otp = otp;
    createdCustomer.otpExpiry = new Date(Date.now() + 5 * 60 * 1000);
    await this.userRepository.updateOne({ id: createdCustomer.id }, createdCustomer);
    
    await sendMail({
      to: customer.email,
      subject: 'Verify your email',
      text: `Your OTP is ${otp}. It will expire in 5 minutes.`,
    });

    const accessToken = this.issueAccessToken(createdCustomer);
    const refreshToken = await this.tokens.generateRefreshToken(createdCustomer.id);

    const { password, otp: _, otpExpiry, ...customerObj } = JSON.parse(
      JSON.stringify(createdCustomer),
    );

    return {
      user: customerObj as Customer,
      accessToken,
      refreshToken,
    };
  } 

  async verifyOtp(userId: string, otp: string) {
    const user = await this.userRepository.getOne({ id: userId });

    if (!user) {
      throw new NotFoundException('User not found');
    }
    if (user.otp !== otp) {
      throw new UnauthorizedException('Invalid OTP code');
    }
    if (user.otpExpiry && user.otpExpiry < new Date()) {
      throw new UnauthorizedException('OTP has expired');
    }

    user.isVerified = true;

    await this.userRepository.updateOne(
      { id: user.id },
      {
        isVerified: true,
        otp: null,
        otpExpiry: null,
      },
    );

    const accessToken = this.issueAccessToken(user);
    const refreshToken = await this.tokens.generateRefreshToken(user.id);

    return {
      message: 'Account verified successfully',
      accessToken,
      refreshToken,
    };
  }

  async verifyEmail(email: string, otp: string) {
    const user = await this.userRepository.getOne({ email });
    if (!user) throw new NotFoundException(MESSAGE.User.notFound);
    if (user.isVerified) throw new ConflictException("Email is already verified");
    if (!user.otp || (!user.otpExpiry || user.otpExpiry < new Date())) throw new UnauthorizedException('OTP has expired or is invalid');
    if (user.otp !== otp) throw new UnauthorizedException('Invalid OTP');
    
    user.isVerified = true;
    user.otp = null;
    user.otpExpiry = null;
    await this.userRepository.updateOne({ id: user.id }, user);
    return { message: 'Email verified successfully', success: true };
  }

  private issueAccessToken(user: any) {
    const accessLevel: 'guest' | 'unverified' | 'verified' = user.isVerified ? 'verified' : 'unverified';

    return this.tokens.generateAccessToken({
      id: user.id,
      role: user.role,
      email: user.email,
      accessLevel, 
    });
  }

  async validateUser(identifier: string, password: string) {
    // must be a ph num of any country e.g +201016916710
    const isItNumber = /^\+?\d{11}$/.test(identifier);
    const isItEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(identifier);

    if (!isItNumber && !isItEmail) {
      throw new UnauthorizedException('Invalid Credentials, either number or email is not valid');
    }
    
    if (isItNumber) {
      const user = await this.userRepository.getOne({ number: identifier });
      if (!user) throw new NotFoundException('User not found');
      const isPasswordValid = await bcrypt.compare(password, user.password);
      if (!isPasswordValid) throw new UnauthorizedException('Invalid Credentials');
      return user;
    } else {
      const user = await this.userRepository.getOne({ email: identifier });
      if (!user) throw new NotFoundException('User not found');
      const isPasswordValid = await bcrypt.compare(password, user.password);
      if (!isPasswordValid) throw new UnauthorizedException('Invalid Credentials');
      return user;
    }
  }

  async refresh(rawRefreshToken: string) {
    const { userId, newRawToken } = await this.tokens.rotateRefreshToken(rawRefreshToken);
    const user = await this.userRepository.getOne({ id: userId });
    if (!user) throw new NotFoundException('User not found');
    this.eventEmitter.emit('session.created', new SessionCreatedEvent(userId));
    return { accessToken: this.issueAccessToken(user), refreshToken: newRawToken };
  }

  @Throttle({ default: { limit: 1, ttl: 60000 } })
  async generateOTP(email: string, purpose: OTPpurpose) {
    const userExist = await this.userRepository.getOne({ email });
    if (!userExist) throw new NotFoundException(MESSAGE.User.notFound);

    const otp = generateOtpCode();
    userExist.otp = otp;
    userExist.otpExpiry = new Date(Date.now() + 5 * 60 * 1000);

    await this.userRepository.updateOne(
      { id: userExist.id },
      {
        otp: userExist.otp,
        otpExpiry: userExist.otpExpiry,
        otpPurpose: purpose as unknown as string,
      },
    );

    await sendMail({
      to: userExist.email,
      subject: 'Your OTP Has Been Sent',
      text: `Your OTP is ${userExist.otp}. It will expire in 5 minutes.`,
    });

    return {
      message: 'OTP sent to your email',
      success: true,
    };
  }

  async forgetPassword(email: ForgetPasswordDTO) {
    const userExist = await this.userRepository.getOne({ email: email.email });
    if (!userExist) {
      throw new UnauthorizedException(
        'If an account exists, a verification code has been sent.',
      );
    }

    const otp = generateOtpCode();
    userExist.otp = otp;
    userExist.otpExpiry = new Date(Date.now() + 3 * 60 * 1000);

    await this.userRepository.updateOne(
      { id: userExist.id },
      {
        otp: userExist.otp,
        otpExpiry: userExist.otpExpiry,
        otpPurpose: 'password_reset',
      },
    );

    await sendMail({
      to: userExist.email,
      subject: 'Forget Password OTP',
      text: `Your OTP is ${userExist.otp}. It will expire in 3 minutes.`,
    });

    return {
      message: 'OTP sent to your email',
      success: true,
    };
  }

  async resetPassword(body: ResetPasswordDTO) {
    const userExist = await this.userRepository.getOne({ email: body.email });
    if (!userExist) {
      throw new UnauthorizedException(
        'If an account exists, a verification code has been sent.',
      );
    }

    if (userExist.otpPurpose !== 'password_reset') {
      throw new UnauthorizedException('Invalid OTP.');
    }

    if (userExist.isVerified === false) {
      throw new UnauthorizedException(
        'Please verify your email before resetting password.',
      );
    }

    if (userExist.otp !== body.otp) throw new UnauthorizedException('Invalid OTP.');
    if (userExist.otpExpiry && userExist.otpExpiry < new Date()) {
      throw new UnauthorizedException('OTP has expired.');
    }

    const hashedPassword = await bcrypt.hash(body.newPassword, 10);

    await this.userRepository.updateOne(
      { id: userExist.id },
      {
        password: hashedPassword,
        otp: null,
        otpExpiry: null,
        otpPurpose: null,
      },
    );

    await this.tokens.revokeAllForUser(userExist.id);
    this.eventEmitter.emit('session.ended', new SessionEndedEvent(userExist.id, 'password_reset'));
    return {
      message: 'Password updated successfully',
      success: true,
    };
  }

  @Throttle({ default: { limit: 1, ttl: 60000 } })
  async resendOtp(data: SendOtpDTO) {
    const userExist = await this.userRepository.getOne({ email: data.email });
    if (!userExist) throw new NotFoundException('User not found');

    const otp = generateOtpCode();
    userExist.otp = otp;
    userExist.otpExpiry = new Date(Date.now() + 3 * 60 * 1000);

    await this.userRepository.updateOne(
      { id: userExist.id },
      {
        otp: userExist.otp,
        otpExpiry: userExist.otpExpiry,
        otpPurpose: data.purpose || OTPpurpose.EMAIL_VERIFICATION,
      },
    );

    await sendMail({
      to: userExist.email,
      subject: 'Verify your email',
      text: `Your OTP is ${userExist.otp}. It will expire in 3 minutes.`,
    });

    return {
      message: 'OTP sent to your email',
      success: true,
    };
  }

  async logoutFromAllDevices(userId: string) {
    await this.tokens.revokeAllForUser(userId);
    this.eventEmitter.emit('session.ended', new SessionEndedEvent(userId, 'all_devices'));
  }

  async logoutFromCurrentDevice(rawToken: string) {
    if (!rawToken) throw new UnauthorizedException('No refresh token provided');
    const record = await this.tokens.validateRefreshToken(rawToken);
    await this.tokens.revokeRefreshToken(rawToken);
    
    this.eventEmitter.emit('session.ended', new SessionEndedEvent(record.userId, 'manual'));
  }
}