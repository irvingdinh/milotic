import {
  Body,
  Controller,
  HttpCode,
  HttpStatus,
  Post,
  Res,
  UnauthorizedException,
} from '@nestjs/common';
import { IsNotEmpty, IsString } from 'class-validator';
import type { Response } from 'express';

import { FirebaseService } from '../../../core/services/external/firebase.service';
import { AuthService } from '../../services/auth.service';
import { UserService } from '../../services/user.service';

class LoginDto {
  @IsString()
  @IsNotEmpty()
  idToken: string;
}

@Controller('/api/auth/login')
export class LoginController {
  constructor(
    private readonly authService: AuthService,
    private readonly userService: UserService,
    private readonly firebaseService: FirebaseService,
  ) {}

  @Post()
  @HttpCode(HttpStatus.OK)
  async invoke(
    @Body() dto: LoginDto,
    @Res({ passthrough: true }) res: Response,
  ) {
    let decoded;
    try {
      decoded = await this.firebaseService.verifyIdToken(dto.idToken);
    } catch {
      throw new UnauthorizedException('Invalid Firebase ID token');
    }

    const user = await this.userService.upsert({
      id: decoded.uid,
      email: decoded.email ?? '',
      name: decoded.name ?? decoded.email?.split('@')[0] ?? 'User',
    });

    const accessToken = this.authService.generateAccessToken(user);
    const refreshToken = await this.authService.generateRefreshToken(user);

    res.cookie(
      'access_token',
      accessToken,
      this.authService.buildCookieOptions('access'),
    );
    res.cookie(
      'refresh_token',
      refreshToken,
      this.authService.buildCookieOptions('refresh'),
    );

    return {
      data: {
        id: user.id,
        email: user.email,
        name: user.name,
        created_at: user.created_at,
        updated_at: user.updated_at,
      },
    };
  }
}
