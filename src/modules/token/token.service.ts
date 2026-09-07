// modules/token/token.service.ts
import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { randomBytes, createHash } from 'crypto';
import { RefreshTokenRepository } from '@models/common/refresh-token.repository';

type Payload = { id: string; role: string; email: string };

const REFRESH_TTL = 30 * 24 * 60 * 60 * 1000;

@Injectable()
export class TokenService {
  constructor(
    private readonly jwt: JwtService,
    private readonly config: ConfigService,
    private readonly refreshTokens: RefreshTokenRepository,
  ) {}

  generateAccessToken(payload: Payload) {
    return this.jwt.sign(payload, {
      secret: this.config.get('access').jwt_secret,
      expiresIn: '15m',
    });
  }



  private hash(token: string) {
    return createHash('sha256').update(token).digest('hex');
  }



  private async persistRefreshToken(userId: string, replacesHash?: string) {
    const raw = randomBytes(64).toString('hex');
    const tokenHash = this.hash(raw);

    await this.refreshTokens.create({
      userId,
      tokenHash,
      expiresAt: new Date(Date.now() + REFRESH_TTL),
      revoked: false,
    });

    if (replacesHash) {
      await this.refreshTokens.updateOne({ tokenHash: replacesHash }, { replacedByTokenHash: tokenHash });
    }

    return raw;
  }



  async generateRefreshToken(userId: string) {
    return this.persistRefreshToken(userId);
  }



  async validateRefreshToken(raw: string) {
    const record = await this.refreshTokens.getOne({ tokenHash: this.hash(raw) });

    if (!record) throw new UnauthorizedException('Invalid refresh token');
    if (record.revoked) {
      await this.revokeAllForUser(record.userId);
      throw new UnauthorizedException('Refresh token reuse detected');
    }
    if (record.expiresAt < new Date()) throw new UnauthorizedException('Refresh token expired');

    return record;
  }



  async rotateRefreshToken(raw: string) {
    const record = await this.validateRefreshToken(raw);
    await this.refreshTokens.updateOne({ tokenHash: record.tokenHash }, { revoked: true });
    const newRaw = await this.persistRefreshToken(record.userId, record.tokenHash);
    return { userId: record.userId, newRawToken: newRaw };
  }



  async revokeRefreshToken(raw: string) {
    await this.refreshTokens.updateOne({ tokenHash: this.hash(raw) }, { revoked: true });
  }



  async revokeAllForUser(userId: string) {
    return this.refreshTokens.updateAll({ userId }, { revoked: true });
  }




}