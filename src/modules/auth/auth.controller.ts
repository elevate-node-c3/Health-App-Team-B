import { Controller, Post, Body, Res, UnauthorizedException, Put, BadRequestException } from '@nestjs/common';import type { Response } from 'express';
import { Public, User, Cookies, Auth } from '@common/decorators';
import { AuthService } from './auth.service';
import { LoginDTO, RegisterDTO } from './dto';
import { setRefreshCookie, clearRefreshCookie } from '@modules/token/refresh-cookie.util';
import { AuthFactoryService } from './factory';
import { MESSAGE } from '@common/constant';
import { ForgetPasswordDTO } from './dto/forgetPassword.dto';
import { ResetPasswordDTO } from './dto/resetPassword.dto';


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
    return { message: MESSAGE.Customer.created , success: true, data: createdCustomer };
  }

  

  @Public()
  @Post('refresh')
  async refresh(@Cookies('refresh_token') rawToken: string, @Res({ passthrough: true }) res: Response) {
    if (!rawToken) throw new UnauthorizedException('No refresh token provided');

    const { accessToken, refreshToken } = await this.authService.refresh(rawToken);
    setRefreshCookie(res, refreshToken);
    return { success: true, data: { accessToken } };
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
      // message: 'Password updated successfully',
      // success: true,
      data: result,
    };
  }


  
}

