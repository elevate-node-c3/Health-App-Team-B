import { MESSAGE } from '@common/constant';
import { generateOtpCode, sendMail } from '@common/helpers';
import { UsersService } from '@modules/users';
import { ConflictException, Injectable, NotFoundException, UnauthorizedException } from '@nestjs/common';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { Throttle } from '@nestjs/throttler';
import * as bcrypt from 'bcrypt';
import { IsNull } from 'typeorm/find-options/operator/IsNull.js';
import { GuestSessionRepository } from '../../database/models';
import { RegisterDto } from './dto';
import { ForgetPasswordDto } from './dto/forgetPassword.dto';
import { ResetPasswordDto } from './dto/resetPassword.dto';
import type { SendOtpDto } from './dto/sendOTP.dto';
import { GuestPromotedEvent } from './events/guest-promoted.event';
import { GuestSessionStartedEvent } from './events/guest-session-started.event';
import { SessionCreatedEvent } from './events/session-created.event';
import { SessionEndedEvent } from './events/session-ended.event';
import { TokenService } from './token/token.service';
import { Customer } from '@modules/customer/customer.entity';
import { OtpPurpose } from '@common/enums';

type GuestSessionShape = {
  pendingIntent: {
    doctorId: string;
    clinicId: string;
    slotId: string;
    date: string;
    time: string;
  } | null;
};

@Injectable()
export class AuthService {
  constructor(
    private readonly usersService: UsersService,
    private readonly tokens: TokenService,
    private readonly guestSessionRepository: GuestSessionRepository,
    private readonly eventEmitter: EventEmitter2,
  ) {}

  async startGuestSession(deviceId: string) {
    let guest = await this.guestSessionRepository.getOne({
      deviceId,
      claimedByUserId: IsNull(),
    });

    if (!guest) {
      guest = await this.guestSessionRepository.create({ deviceId });
    }

    this.eventEmitter.emit('guest.session.started', new GuestSessionStartedEvent(guest.id, guest.deviceId));

    return {
      guestId: guest.id,
      deviceId: guest.deviceId,
    };
  }

  async setPendingIntent(
    guestId: string,
    intent: {
      doctorId: string;
      clinicId: string;
      slotId: string;
      date: string;
      time: string;
    },
  ) {
    const guest = await this.guestSessionRepository.getOne({ id: guestId });
    if (!guest) throw new NotFoundException('Guest session not found');

    await this.guestSessionRepository.updateOne({ id: guestId }, { pendingIntent: intent });
    return { success: true };
  }

  async login(identifier: string, password: string, guestId?: string) {
    const user = await this.validateUser(identifier, password);
    if (!user) throw new UnauthorizedException('Invalid credentials');
    if (!user.isVerified) throw new UnauthorizedException('Email is not verified');

    const refreshToken = await this.tokens.generateRefreshToken(user.id);
    this.eventEmitter.emit('session.created', new SessionCreatedEvent(user.id));
    // If there's a guest session, handle promotion and resume intent
    const resumeIntent = await this.handleGuestPromotion(guestId, user.id, 'login');
    return {
      accessToken: this.issueAccessToken(user),
      refreshToken,
      resumeIntent,
    };
  }

  async logout(rawRefreshToken: string) {
    await this.tokens.revokeRefreshToken(rawRefreshToken);
    return { message: 'Logged out successfully', success: true };
  }

  async register(registerDto: RegisterDto) {
    registerDto.password = await bcrypt.hash(registerDto.password, 10);
    const createdCustomer = await this.usersService.createUser(registerDto);

    await sendMail({
      to: createdCustomer.email,
      subject: 'Verify your email',
      text: `Your OTP is ${createdCustomer.otp}. It will expire in 5 minutes.`,
    });

    // If there's a guest session, handle promotion and resume intent
    const resumeIntent = await this.handleGuestPromotion(registerDto.guestId, createdCustomer.id, 'register');

    const accessToken = this.issueAccessToken(createdCustomer);
    const refreshToken = await this.tokens.generateRefreshToken(createdCustomer.id);
    const { password, otp: _otp, otpExpiry, ...customerObj } = JSON.parse(JSON.stringify(createdCustomer));

    return {
      user: { ...customerObj, resumeIntent } as Customer & {
        resumeIntent?: Record<string, any>;
      },
      accessToken,
      refreshToken,
    };
  }

  async verifyEmail(email: string, otp: string) {
    const user = await this.usersService.findUserByEmail(email);
    if (!user) throw new NotFoundException(MESSAGE.User.notFound);
    if (user.isVerified) throw new ConflictException('Email is already verified');
    if (!user.otp || !user.otpExpiry || user.otpExpiry < new Date())
      throw new UnauthorizedException('OTP has expired or is invalid');
    if (user.otp !== otp) throw new UnauthorizedException('Invalid OTP');

    user.isVerified = true;
    user.otp = null;
    user.otpExpiry = null;
    await this.usersService.updateUser(user.id, user);

    const accessToken = this.issueAccessToken(user);
    const refreshToken = await this.tokens.generateRefreshToken(user.id);

    return {
      message: 'Email verified successfully',
      success: true,
      accessToken,
      refreshToken,
    };
  }

  private async handleGuestPromotion(guestId: string | undefined, userId: string, via: 'login' | 'register') {
    if (!guestId) return null;
    const guestSession = await this.guestSessionRepository.getOne({
      id: guestId,
    });
    if (!guestSession) return null;

    if (guestSession.claimedByUserId && guestSession.claimedByUserId !== userId) {
      return null;
    }

    this.eventEmitter.emit('guest.session.promoted', new GuestPromotedEvent(guestId, userId, via));

    return this.resolveResumeIntent(guestSession);
  }

  private async resolveResumeIntent(session: GuestSessionShape) {
    if (!session.pendingIntent) return null;

    return { ...session.pendingIntent, slotAvailable: null };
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
      const user = await this.usersService.findUserByNumber(identifier);
      if (!user) throw new NotFoundException('User not found');
      const isPasswordValid = await bcrypt.compare(password, user.password);
      if (!isPasswordValid) throw new UnauthorizedException('Invalid Credentials');
      return user;
    } else {
      const user = await this.usersService.findUserByEmail(identifier);
      if (!user) throw new NotFoundException('User not found');
      const isPasswordValid = await bcrypt.compare(password, user.password);
      if (!isPasswordValid) throw new UnauthorizedException('Invalid Credentials');
      return user;
    }
  }

  async refresh(rawRefreshToken: string) {
    const { userId, newRawToken } = await this.tokens.rotateRefreshToken(rawRefreshToken);
    const user = await this.usersService.findUserById(userId);
    if (!user) throw new NotFoundException('User not found');
    this.eventEmitter.emit('session.created', new SessionCreatedEvent(userId));
    return {
      accessToken: this.issueAccessToken(user),
      refreshToken: newRawToken,
    };
  }

  async forgetPassword(forgetPasswordDto: ForgetPasswordDto) {
    const userExist = await this.usersService.findUserByEmail(forgetPasswordDto.email);
    if (!userExist) {
      throw new UnauthorizedException('If an account exists, a verification code has been sent.');
    }

    const otp = generateOtpCode();
    userExist.otp = otp;
    userExist.otpExpiry = new Date(Date.now() + 3 * 60 * 1000);

    await this.usersService.updateUser(userExist.id, {
      otp: userExist.otp,
      otpExpiry: userExist.otpExpiry,
      otpPurpose: 'password_reset',
    });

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

  async resetPassword(body: ResetPasswordDto) {
    const userExist = await this.usersService.findUserByEmail(body.email);
    if (!userExist) {
      throw new UnauthorizedException('If an account exists, a verification code has been sent.');
    }

    if (userExist.otpPurpose !== 'password_reset') {
      throw new UnauthorizedException('Invalid OTP.');
    }

    if (userExist.isVerified === false) {
      throw new UnauthorizedException('Please verify your email before resetting password.');
    }

    if (userExist.otp !== body.otp) throw new UnauthorizedException('Invalid OTP.');
    if (userExist.otpExpiry && userExist.otpExpiry < new Date()) {
      throw new UnauthorizedException('OTP has expired.');
    }

    const hashedPassword = await bcrypt.hash(body.newPassword, 10);

    await this.usersService.updateUser(userExist.id, {
      password: hashedPassword,
      otp: null,
      otpExpiry: null,
      otpPurpose: null,
    });

    await this.tokens.revokeAllForUser(userExist.id);
    this.eventEmitter.emit('session.ended', new SessionEndedEvent(userExist.id, 'password_reset'));
    return {
      message: 'Password updated successfully',
      success: true,
    };
  }

  @Throttle({ default: { limit: 1, ttl: 60000 } })
  async resendOtp(sendOtpDto: SendOtpDto) {
    const userExist = await this.usersService.findUserByEmail(sendOtpDto.email);
    if (!userExist) throw new NotFoundException('User not found');

    const otp = generateOtpCode();
    userExist.otp = otp;
    userExist.otpExpiry = new Date(Date.now() + 3 * 60 * 1000);

    await this.usersService.updateUser(userExist.id, {
      otp: userExist.otp,
      otpExpiry: userExist.otpExpiry,
      otpPurpose: sendOtpDto.purpose || OtpPurpose.EMAIL_VERIFICATION,
    });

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
