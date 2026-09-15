import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { randomUUID } from 'crypto';
<<<<<<< Updated upstream
import { RefreshTokenRepository } from '@models/common/refresh-token.repository';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { SuspectedCredentialReuseDetectedEvent } from '@modules/auth/events/suspected-credential-reuse-detected.event';
=======
import { RefreshTokenRepository } from '../../database/models/common/refresh-token.repository';
>>>>>>> Stashed changes

type AccessLevel = 'guest' | 'unverified' | 'verified';
type RefreshPayload = { sub: string; jti: string };
type Payload = { 
  id: string; 
  role: string; 
  email: string; 
  accessLevel: AccessLevel; 
};

const REFRESH_TTL_MS = 30 * 24 * 60 * 60 * 1000; // 30 days
const REFRESH_TTL_JWT = '30d';
const REFRESH_GRACE_PERIOD_MS = 20 * 1000;

@Injectable()
export class TokenService {
  constructor(
    private readonly jwt: JwtService,
    private readonly config: ConfigService,
    private readonly refreshTokens: RefreshTokenRepository,
    private readonly eventEmitter: EventEmitter2, 
  ) {}



  generateAccessToken(payload: Payload) {
    return this.jwt.sign(payload, {
      secret: this.config.get('access').jwt_secret,
      expiresIn: '15m',
    });
  }



  private async persistAndSign(userId: string, replaces?: string): Promise<string> {
    const jti = randomUUID();

    await this.refreshTokens.create({
      userId,
      jti,
      expiresAt: new Date(Date.now() + REFRESH_TTL_MS),
      revoked: false,
    });

    if (replaces) {
      await this.refreshTokens.updateOne({ jti: replaces }, { replacedByJti: jti });
    }

    return this.jwt.sign(
      { sub: userId, jti },
      {
        secret: this.config.get('refresh').jwt_secret,
        expiresIn: REFRESH_TTL_JWT,
      },
    );
  }



  async generateRefreshToken(userId: string): Promise<string> {
    return this.persistAndSign(userId);
  }



  private verifyJwt(rawJwt: string): RefreshPayload {
    try {
      return this.jwt.verify<RefreshPayload>(rawJwt, {
        secret: this.config.get('refresh').jwt_secret,
      });
    } catch {
      throw new UnauthorizedException('Invalid refresh token');
    }
  }



  async validateRefreshToken(rawJwt: string) {
    const { jti, sub } = this.verifyJwt(rawJwt);

    const record = await this.refreshTokens.getOne({ jti });

   
    if (!record) throw new UnauthorizedException('Invalid refresh token');
    
    if (record.revoked) {
      const updatedAt = (record as any).updatedAt || (record as any).createdAt;
  
      const isWithinGracePeriod = 
        updatedAt && (Date.now() - new Date(updatedAt).getTime() < REFRESH_GRACE_PERIOD_MS);

      if (isWithinGracePeriod) {
        throw new UnauthorizedException('Token recently refreshed from another request');
      }

      await this.revokeAllForUser(sub);
      this.eventEmitter.emit(
        'suspected.credential.reuse',
        new SuspectedCredentialReuseDetectedEvent(sub)
      );
      throw new UnauthorizedException('Refresh token reuse detected');
    }
    if (record.expiresAt < new Date()) throw new UnauthorizedException('Refresh token expired');

    return record;
  }



  async rotateRefreshToken(rawJwt: string) {
    const record = await this.validateRefreshToken(rawJwt);
    await this.refreshTokens.updateOne({ jti: record.jti }, { revoked: true });
    const newRawToken = await this.persistAndSign(record.userId, record.jti);
    return { userId: record.userId, newRawToken };
  }



  async revokeRefreshToken(rawJwt: string): Promise<void> {
    try {
      const { jti } = this.verifyJwt(rawJwt);
      await this.refreshTokens.updateOne({ jti }, { revoked: true });
    } catch {
    }
  }


  
  async revokeAllForUser(userId: string) {
    return this.refreshTokens.updateAll({ userId }, { revoked: true });
  }
}