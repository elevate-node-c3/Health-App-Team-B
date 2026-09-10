import { 
  Controller, 
  Post, 
  Delete, 
  Put, 
  Body, 
  Res, 
  UnauthorizedException, 
  BadRequestException, 
  UseGuards 
} from '@nestjs/common';
import type { Response } from 'express';
import { Public, User, Cookies, Auth } from '@common/decorators';
import { AuthGuard } from '@common/guards';
import { Throttle } from '@nestjs/throttler';
import { MESSAGE } from '@common/constant';
import { AuthService } from './auth.service';
import { AuthFactoryService } from './factory';
import { LoginDTO, RegisterDTO, SendOtpDTO, VerifyEmailDTO, ForgetPasswordDTO, ResetPasswordDTO } from './dto';
import { setRefreshCookie, clearRefreshCookie } from '@modules/token/refresh-cookie.util';

@Controller('auth')
export class AuthController {
  constructor(
    private readonly authService: AuthService,
    private readonly authFactoryService: AuthFactoryService,
  ) {}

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
  async login(@Body() LoginDTO: LoginDTO, @Res({ passthrough: true }) res: Response) {
    const { accessToken, refreshToken } = await this.authService.login(LoginDTO.identifier, LoginDTO.password);
    setRefreshCookie(res, refreshToken);
    return { success: true, data: { accessToken } };
  }

  @Post('/register')
  async register(@Body() registerDTO: RegisterDTO) {
    const customer = await this.authFactoryService.createCustomer(registerDTO);
    const createdCustomer = await this.authService.register(customer);
    return { message: MESSAGE.Customer.created, success: true, data: createdCustomer };
  }

  @Post('verify-otp')
  @UseGuards(AuthGuard)
  async verifyOtp(
    @User('id') userId: string,
    @Body() dto: VerifyEmailDTO,
  ) {
    return this.authService.verifyOtp(userId, dto.otp);
  }

  @Post('/verify-email')
  async verifyEmail(@Body() body: VerifyEmailDTO) {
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
  @Post('/sendOTP')
  async generateOTP(@Body() dto: SendOtpDTO) {
    const result = await this.authService.generateOTP(dto.email, dto.purpose);
    return { success: true, message: 'OTP sent successfully', data: result };
  }

  @Throttle({ default: { limit: 1, ttl: 60000 } })
  @Post('resend-otp')
  async resendOtp(@Body() dto: SendOtpDTO) {
    const result = await this.authService.resendOtp(dto);
    return { success: true, message: 'OTP sent successfully', data: result };
  }

  @Put('/forget-password')
  async forgetPassword(@Body() forgetPasswordDTO: ForgetPasswordDTO) {
    const result = await this.authService.forgetPassword(forgetPasswordDTO);
    return {
      message: 'OTP sent to your email',
      success: true,
      data: result,
    };
  }

  @Auth(['customer', 'admin'])
  @Put('/reset-password')
  async resetPassword(@Body() dto: ResetPasswordDTO) {
    const result = await this.authService.resetPassword(dto);
    return {
      message: 'Password updated successfully',
      success: true,
      data: result,
    };
  }

  @Auth(['customer', 'admin'])
  @Delete('/logout-from-all-devices')
  async logoutFromAllDevices(
    @User('id') userId: string,
    @Res({ passthrough: true }) res: Response,
  ) {
    await this.authService.logoutFromAllDevices(userId);
    clearRefreshCookie(res);
    return { message: 'Logged out successfully from all devices', success: true };
  }

  @Auth(['customer', 'admin'])
  @Delete('/logout')
  async logoutFromCurrentDevice(
    @Cookies('refresh_token') rawToken: string,
    @Res({ passthrough: true }) res: Response,
  ) {
    await this.authService.logoutFromCurrentDevice(rawToken);
    clearRefreshCookie(res);
    return { message: 'Logged out successfully', success: true };
  }
}