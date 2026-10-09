import { Auth, Cookies, Public, User,  } from '@common/decorators';
import { BadRequestException, Body, Controller, Delete, Post, Put, Res, UnauthorizedException } from '@nestjs/common';
import { Throttle } from '@nestjs/throttler';
import type { Response } from 'express';
import { AuthService } from './auth.service';
import {
  ForgetPasswordSchema,
  LoginSchema,
  RegisterSchema,
  ResetPasswordSchema,
  SendOTPSchema,
  VerifyEmailSchema,
  type ForgetPasswordDto,
  type LoginDto,
  type RegisterDto,
  type ResetPasswordDto,
  type SendOtpDto,
  type VerifyEmailDto,
} from './dto';
import { clearRefreshCookie, setRefreshCookie } from './token';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Public()
  @Post('guest-session')
  async startGuestSession(@Body('deviceId') deviceId: string) {
    if (!deviceId) {
      throw new BadRequestException('Device ID is required');
    }

    const session = await this.authService.startGuestSession(deviceId);
    return {
      success: true,
      data: session,
    };
  }

  @Public()
  @Post('login')
  async login(@Body({ schema: LoginSchema }) loginDto: LoginDto, @Res({ passthrough: true }) res: Response) {
    const { accessToken, refreshToken, resumeIntent } = await this.authService.login(
      loginDto.identifier,
      loginDto.password,
      loginDto.guestId,
    );
    setRefreshCookie(res, refreshToken);
    return { success: true, data: { accessToken, resumeIntent } };
  }

  @Post('/register')
  async register(@Body({ schema: RegisterSchema }) registerDto: RegisterDto) {
    // const customer = await this.authFactoryService.createCustomer(registerDto);
    return this.authService.register(registerDto);
  }

  @Public()
  @Post('guest-session/intent')
  async setPendingIntent(
    @Body()
    body: {
      guestId: string;
      doctorId: string;
      clinicId: string;
      slotId: string;
      date: string;
      time: string;
    },
  ) {
    const { guestId, ...intent } = body;
    const result = await this.authService.setPendingIntent(guestId, intent);
    return { success: true, data: result };
  }

  @Post('/verify-email')
  async verifyEmail(@Body({ schema: VerifyEmailSchema }) body: VerifyEmailDto) {
    const { email, otp } = body;
    await this.authService.verifyEmail(email, otp);
    return {
      message: 'Email verified successfully',
      success: true,
    };
  }

  @Public()
  @Post('refresh')
  async refresh(@Cookies('refresh_token') rawToken: string, @Res({ passthrough: true }) res: Response) {
    if (!rawToken) throw new UnauthorizedException('No refresh token provided');

    const { accessToken, refreshToken } = await this.authService.refresh(rawToken);
    setRefreshCookie(res, refreshToken);
    return { success: true, data: { accessToken } };
  }

  @Throttle({ default: { limit: 1, ttl: 60000 } })
  @Post('resend-otp')
  async resendOtp(@Body({ schema: SendOTPSchema }) sendOtpDto: SendOtpDto) {
    const result = await this.authService.resendOtp(sendOtpDto);
    return { success: true, message: 'OTP sent successfully', data: result };
  }

  @Put('/forget-password')
  async forgetPassword(@Body({ schema: ForgetPasswordSchema }) forgetPasswordDto: ForgetPasswordDto) {
    const result = await this.authService.forgetPassword(forgetPasswordDto);
    return {
      message: 'OTP sent to your email',
      success: true,
      data: result,
    };
  }

  @Auth(['customer', 'admin'])
  @Put('/reset-password')
  async resetPassword(@Body({ schema: ResetPasswordSchema }) dto: ResetPasswordDto) {
    const result = await this.authService.resetPassword(dto);
    return {
      message: 'Password updated successfully',
      success: true,
      data: result,
    };
  }

  @Auth(['customer', 'admin'])
  @Delete('/logout-from-all-devices')
  async logoutFromAllDevices(@User('id') userId: string, @Res({ passthrough: true }) res: Response) {
    await this.authService.logoutFromAllDevices(userId);
    clearRefreshCookie(res);
    return {
      message: 'Logged out successfully from all devices',
      success: true,
    };
  }

  @Auth(['customer', 'admin'])
  @Delete('/logout')
  async logoutFromCurrentDevice(@Cookies('refresh_token') rawToken: string, @Res({ passthrough: true }) res: Response) {
    await this.authService.logoutFromCurrentDevice(rawToken);
    clearRefreshCookie(res);
    return { message: 'Logged out successfully', success: true };
  }
}
