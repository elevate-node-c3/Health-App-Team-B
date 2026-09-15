<<<<<<< Updated upstream
import { PUBLIC, IS_GUEST_ALLOWED_KEY, REQUIRE_ACCESS_LEVEL_KEY } from '@common/decorators';
import { UserRepository } from '@models/index';
import { CanActivate, ExecutionContext, Injectable, NotFoundException, UnauthorizedException, ForbiddenException } from '@nestjs/common';
=======
import { PUBLIC, IS_GUEST_ALLOWED_KEY } from '@common/decorators';
import { CanActivate, ExecutionContext, Injectable, NotFoundException, UnauthorizedException } from '@nestjs/common';
>>>>>>> Stashed changes
import { ConfigService } from '@nestjs/config';
import { Reflector } from '@nestjs/core';
import { JwtService, TokenExpiredError } from '@nestjs/jwt';
import { UserRepository } from '../../database/models';

@Injectable()
export class AuthGuard implements CanActivate {
  constructor(
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
    private readonly userRepository: UserRepository,
    private readonly reflector: Reflector,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    try {
      const publicVal = this.reflector.get(PUBLIC, context.getHandler());
      if (publicVal) return true;

      const request = context.switchToHttp().getRequest();
      const { authorization } = request.headers;
      const deviceId = request.headers['x-device-id'] as string;

      const isGuestAllowed = this.reflector.get(
        IS_GUEST_ALLOWED_KEY,
        context.getHandler(),
      );

      const requiredAccessLevel = this.reflector.get<string>(
        REQUIRE_ACCESS_LEVEL_KEY,
        context.getHandler(),
      );

      if (authorization) {
        const payload = this.jwtService.verify<{
          id: string;
          role: string;
          email: string;
          accessLevel?: 'guest' | 'unverified' | 'verified';
        }>(authorization, {
          secret: this.configService.get('access').jwt_secret,
        });

        const userExist = await this.userRepository.getOne({ id: payload.id });
        if (!userExist) throw new NotFoundException('User not found');

        if (requiredAccessLevel && payload.accessLevel && payload.accessLevel !== requiredAccessLevel) {
          throw new ForbiddenException(`Access denied. Requires ${requiredAccessLevel} level.`);
        }

        request.user = userExist;
        return true;
      }

      if (isGuestAllowed && deviceId) {
        request.user = { isGuest: true, deviceId };
        return true;
      }

      throw new UnauthorizedException('Unauthorized');
    } catch (err) {
      if (err instanceof ForbiddenException) {
        throw err;
      }
      if (err instanceof TokenExpiredError) {
        throw new UnauthorizedException('TOKEN_EXPIRED');
      }
      console.log('AuthGuard error:', err);

      throw new UnauthorizedException((err as Error).message || 'Unauthorized');
    }
  }
}