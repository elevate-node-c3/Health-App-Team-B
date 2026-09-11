import { MESSAGE } from '@common/constant';
import { Auth, Cookies, Public } from '@common/decorators';
import { clearRefreshCookie, setRefreshCookie } from '@modules/token/refresh-cookie.util';
import { BadRequestException, Body, Controller, Post, Put, Res, UnauthorizedException } from '@nestjs/common';
import { Throttle } from '@nestjs/throttler';
import type { Response } from 'express';
import { AuthService } from './auth.service';
import { LoginDTO, RegisterDTO } from './dto';
import { ForgetPasswordDTO } from './dto/forgetPassword.dto';
import { ResetPasswordDTO } from './dto/resetPassword.dto';
import { SendOtpDTO } from './dto/sendOTP.dto';
import { AuthFactoryService } from './factory';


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
    const { accessToken, refreshToken, resumeIntent } = await this.authService.login(LoginDTO.identifier, LoginDTO.password, LoginDTO.guestId);
    setRefreshCookie(res, refreshToken);
    return { success: true, data: { accessToken, resumeIntent } };
  }


  @Post('/register')
  async register(@Body() registerDTO: RegisterDTO) {
    const customer = await this.authFactoryService.createCustomer(registerDTO);
    const createdCustomer = await this.authService.register(customer, registerDTO.guestId);
    return { message: MESSAGE.Customer.created , success: true, data: createdCustomer };
  }

  @Public()
  @Post('guest-session/intent')
  async setPendingIntent(
  @Body() body: { guestId: string; doctorId: string; clinicId: string; slotId: string; date: string; time: string },
) {
  const { guestId, ...intent } = body;
  const result = await this.authService.setPendingIntent(guestId, intent);
  return { success: true, data: result };
} 
  
  @Post('/verify-email')
  async verifyEmail(@Body() body: { email: string; otp: string }) {
    const { email, otp } = body;
    const result = await this.authService.verifyEmail(email, otp);
    return { message: 'Email verified successfully', success: true };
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



  @Post('logout')
    async logout(@Cookies('refresh_token') rawToken: string, @Res({ passthrough: true }) res: Response) {
      if (rawToken) await this.authService.logout(rawToken);
      clearRefreshCookie(res);
      return { message: 'Logged out' };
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



  //reset password
  @Auth(['customer','admin'])
  @Put('/reset-password')
  async resetPassword(@Body() dto: ResetPasswordDTO) {
    const result = await this.authService.resetPassword(dto);
    return {
      message: 'Password updated successfully',
      success: true,
      data: result,
    };
  }


  
}

