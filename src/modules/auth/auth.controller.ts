import { Controller, Post, Body, Res, UnauthorizedException } from '@nestjs/common';
import type { Response } from 'express';
import { Public, User, Cookies, Auth } from '@common/decorators';
import { AuthService } from './auth.service';
import { LoginDTO, ResetPasswordDTO, RegisterDTO } from './dto';
import { setRefreshCookie, clearRefreshCookie } from '@modules/token/refresh-cookie.util';
import { AuthFactoryService } from './factory';
import { MESSAGE } from '@common/constant';

@Controller('auth')
export class AuthController {
  constructor(
    private readonly authService: AuthService,
    private readonly authFactoryService: AuthFactoryService,
  ) {}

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

  
}

