import { MESSAGE } from '@common/constant';
import { Auth, Cookies, Public, User } from '@common/decorators';
import { clearRefreshCookie, setRefreshCookie } from '@modules/token/refresh-cookie.util';
import {
  BadRequestException,
  Body,
  Controller,
  Delete,
  Post,
  Put,
  Res,
  UnauthorizedException
} from '@nestjs/common';
import { Throttle } from '@nestjs/throttler';
import type { Response } from 'express';
import { AuthService } from './auth.service';
import { ForgetPasswordDTO, LoginDTO, RegisterDTO, ResetPasswordDTO, SendOtpDTO, VerifyEmailDTO } from './dto';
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
  
<<<<<<< Updated upstream
  @Post('/verify-email')
  async verifyEmail(@Body() body: VerifyEmailDTO) {
    const { email, otp } = body;
    await this.authService.verifyEmail(email, otp);
    return {
      message: 'Email verified successfully',
      success: true,
    };
  }
=======
 @Post('/verify-email')
  async verifyEmail(@Body() body: VerifyEmailDTO) {
  const { email, otp } = body;
>>>>>>> Stashed changes


<<<<<<< Updated upstream
=======
  return {
    message: 'Email verified successfully',
    success: true,
  };
  }

>>>>>>> Stashed changes

  @Public()
  @Post('refresh')
  async refresh(@Cookies('refresh_token') rawToken: string, @Res({ passthrough: true }) res: Response) {
    if (!rawToken) throw new UnauthorizedException('No refresh token provided');

    const { accessToken, refreshToken } = await this.authService.refresh(rawToken);
    setRefreshCookie(res, refreshToken);
    return { success: true, data: { accessToken } };
  }



<<<<<<< Updated upstream
  @Throttle({ default: { limit: 1, ttl: 60000 } })
  @Post('resend-otp')
  async resendOtp(@Body() dto: SendOtpDTO) {
    const result = await this.authService.resendOtp(dto);
    return { success: true, message: 'OTP sent successfully', data: result };
  }


=======
  @Post('logout')
    async logout(@Cookies('refresh_token') rawToken: string, @Res({ passthrough: true }) res: Response) {
      if (rawToken) await this.authService.logout(rawToken);
      clearRefreshCookie(res);
      return { message: 'Logged out' };
    }
  
>>>>>>> Stashed changes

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

<<<<<<< Updated upstream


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

=======
  
  @Throttle({ default: { limit: 1, ttl: 60000 } })
  @Post('resend-otp')
  async resendOtp(@Body() dto: SendOtpDTO) {
    const result = await this.authService.resendOtp(dto);
    return { success: true, message: 'OTP sent successfully', data: result };
  }
  
>>>>>>> Stashed changes
}