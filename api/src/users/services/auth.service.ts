import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { InjectRepository } from '@nestjs/typeorm';
import { randomBytes, randomUUID } from 'crypto';
import type { CookieOptions, Response } from 'express';
import { MoreThan, Repository } from 'typeorm';

import { AppConfig } from '../../core/config/config';
import { RefreshTokenEntity } from '../../core/entities/refresh-token.entity';
import { UserEntity } from '../../core/entities/user.entity';
import { HashService } from '../../core/services/hash.service';
import { UserService } from './user.service';

interface JwtPayload {
  sub: string;
  email: string;
  exp: number;
}

@Injectable()
export class AuthService {
  constructor(
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
    private readonly userService: UserService,
    @InjectRepository(RefreshTokenEntity)
    private readonly refreshTokenRepo: Repository<RefreshTokenEntity>,
  ) {}

  generateAccessToken(user: UserEntity): string {
    return this.jwtService.sign({ sub: user.id, email: user.email });
  }

  async generateRefreshToken(user: UserEntity): Promise<string> {
    const config = this.configService.get<AppConfig>('root')!;
    const rawToken = randomBytes(32).toString('hex');
    const tokenHash = HashService.sha256(rawToken);

    const expiresAt = new Date();
    expiresAt.setDate(
      expiresAt.getDate() + config.jwt.refreshTokenExpiresInDays,
    );

    const entity = this.refreshTokenRepo.create({
      id: randomUUID(),
      user_id: user.id,
      token_hash: tokenHash,
      expires_at: expiresAt,
    });
    await this.refreshTokenRepo.save(entity);

    return rawToken;
  }

  async getCurrentUser(
    accessToken?: string,
    refreshToken?: string,
  ): Promise<{ user: UserEntity; newAccessToken?: string } | null> {
    if (accessToken) {
      try {
        const payload = this.jwtService.verify<JwtPayload>(accessToken, {
          ignoreExpiration: true,
        });

        const now = Math.floor(Date.now() / 1000);
        if (payload.exp < now) {
          // Access token expired, fall through to refresh token
        } else {
          const user = await this.userService.findById(payload.sub);
          if (!user) return null;

          const remainingSeconds = payload.exp - now;
          if (remainingSeconds < 5 * 60) {
            const newAccessToken = this.generateAccessToken(user);
            return { user, newAccessToken };
          }

          return { user };
        }
      } catch {
        // Invalid signature, fall through to refresh token
      }
    }

    if (refreshToken) {
      const tokenHash = HashService.sha256(refreshToken);
      const record = await this.refreshTokenRepo.findOneBy({
        token_hash: tokenHash,
        expires_at: MoreThan(new Date()),
      });

      if (!record) return null;

      const user = await this.userService.findById(record.user_id);
      if (!user) return null;

      const newAccessToken = this.generateAccessToken(user);
      return { user, newAccessToken };
    }

    return null;
  }

  async deleteRefreshToken(rawToken: string): Promise<void> {
    const tokenHash = HashService.sha256(rawToken);
    await this.refreshTokenRepo.delete({ token_hash: tokenHash });
  }

  buildCookieOptions(type: 'access' | 'refresh'): CookieOptions {
    const config = this.configService.get<AppConfig>('root')!;
    return {
      httpOnly: true,
      secure: config.cookie.secure,
      sameSite: config.cookie.sameSite,
      domain: config.cookie.domain,
      path: '/',
      maxAge:
        type === 'access'
          ? config.jwt.accessTokenExpiresIn * 1000
          : config.jwt.refreshTokenExpiresInDays * 24 * 60 * 60 * 1000,
    };
  }

  clearCookie(res: Response, name: string): void {
    const config = this.configService.get<AppConfig>('root')!;
    res.clearCookie(name, {
      httpOnly: true,
      secure: config.cookie.secure,
      sameSite: config.cookie.sameSite,
      domain: config.cookie.domain,
      path: '/',
    });
  }
}
