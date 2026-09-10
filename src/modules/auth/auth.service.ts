import { Injectable, UnauthorizedException, NotFoundException, ConflictException } from '@nestjs/common';
import * as bcrypt from 'bcrypt';
import { UserRepository } from '@models/common/user.repository';
import { TokenService } from '@modules/token/token.service';
import { Customer, CustomerRepository } from '@models/index';
import { generateOTP, sendMail } from '@common/helpers';
import { ResetPasswordDTO } from './dto/resetPassword.dto';
import { ForgetPasswordDTO } from './dto/forgetPassword.dto';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { GuestSessionRepository } from '@models/index';
import { GuestSessionStartedEvent } from './events/guest-session-started.event';
import { MESSAGE } from '@common/constant';
import { OTPpurpose } from '@common/constant/otp.constant';
import { Throttle } from '@nestjs/throttler';
import { IsNull } from 'typeorm/find-options/operator/IsNull.js';
import { GuestPromotedEvent } from './events/guest-promoted.event';

type GuestSessionShape = {
  pendingIntent: { doctorId: string; clinicId: string; slotId: string; date: string; time: string } | null;
};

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
    let guest = await this.guestSessionRepository.getOne({ deviceId, claimedByUserId: IsNull() });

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


  async setPendingIntent(
    guestId: string,
    intent: { doctorId: string; clinicId: string; slotId: string; date: string; time: string },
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
    // If there's a guest session, handle promotion and resume intent
    const resumeIntent = await this.handleGuestPromotion(guestId, user.id, 'login');
    return { accessToken: this.issueAccessToken(user), refreshToken, resumeIntent };
  }

  async logout(rawRefreshToken: string) {
    await this.tokens.revokeRefreshToken(rawRefreshToken);
  }

  

  async register(customer: Customer, guestId?: string) {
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
      // If there's a guest session, handle promotion and resume intent
      const resumeIntent = await this.handleGuestPromotion(guestId, createdCustomer.id, 'register');

    const { password, otp, otpExpiry, ...customerObj } = JSON.parse(
      JSON.stringify(createdCustomer),
    );
    
    return {...customerObj, resumeIntent} as Customer & { resumeIntent?: Record<string, any> };
  }

  

  async verifyEmail(email: string, otp: string) {
    const user = await this.userRepository.getOne({ email });
    if ( !user) throw new NotFoundException(MESSAGE.User.notFound);
    if (user.isVerified) throw new ConflictException("Email is already verified");
    if (!user.otp || (!user.otpExpiry || user.otpExpiry < new Date())) throw new UnauthorizedException('OTP has expired or is invalid');
    if (user.otp !== otp) throw new UnauthorizedException('Invalid OTP');
    user.isVerified = true;
    user.otp = null;
    user.otpExpiry = null;
    await this.userRepository.updateOne({ id: user.id }, user);
    return { message: 'Email verified successfully', success: true };

  }

  private async handleGuestPromotion(guestId: string | undefined, userId: string, via: 'login' | 'register') {
    if(!guestId) return null;
    const guestSession = await this.guestSessionRepository.getOne({ id: guestId });
    if (!guestSession) return null;

    if (guestSession.claimedByUserId && guestSession.claimedByUserId !== userId) {
      return null;
    }

    this.eventEmitter.emit('guest.session.promoted', new GuestPromotedEvent( guestId, userId, via ));

    return this.resolveResumeIntent(guestSession);
  }

  private async resolveResumeIntent(session: GuestSessionShape) {
    if(!session.pendingIntent) return null;

    return { ...session.pendingIntent, slotAvailable: null };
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



  @Throttle({ default: { limit: 1, ttl: 60000 } }) // 1 request per 60s
  async generateOTP(email: string, purpose: OTPpurpose) {
    const userExist = await this.userRepository.getOne({
      email: email,
    });
  
    if (!userExist) throw new NotFoundException(MESSAGE.User.notFound);
    const otp = generateOTP();
    userExist.otp = otp;
    userExist.otpExpiry = new Date(Date.now() + 5 * 60 * 1000);

    await this.userRepository.updateOne(
      { id: userExist.id },
      {
        otp: userExist.otp,
        otpExpiry: userExist.otpExpiry,
        otpPurpose: OTPpurpose as unknown as string,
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
  


  // forget password
  async forgetPassword(email: ForgetPasswordDTO) {
    const userExist = await this.userRepository.getOne({
      email: email.email,
    });

    if (!userExist)
      throw new UnauthorizedException(
        'If an account exists, a verification code has been sent.',
      );

    const otp = generateOTP();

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



  //reset password
  async resetPassword(body: ResetPasswordDTO) {

    const userExist = await this.userRepository.getOne({
      email: body.email,
    });

    if (!userExist)
      throw new UnauthorizedException(
        'If an account exists, a verification code has been sent.',
      );

    // OTP must belong to password reset
    if (userExist.otpPurpose !== 'password_reset') {
      throw new UnauthorizedException('Invalid OTP.');
    }

    if (userExist.isVerified === false)
      throw new UnauthorizedException(
        'Please verify your email before resetting password.',
      );

    if (userExist.otp !== body.otp)
      throw new UnauthorizedException('Invalid OTP.');

    if (userExist.otpExpiry && userExist.otpExpiry < new Date())
      throw new UnauthorizedException('OTP has expired.');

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

    return {
      message: 'Password updated successfully',
      success: true,
    };
  }
}



