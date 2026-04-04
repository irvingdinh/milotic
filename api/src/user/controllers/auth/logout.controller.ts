import {
  Controller,
  HttpCode,
  HttpStatus,
  Post,
  Req,
  Res,
} from '@nestjs/common';
import type { Request, Response } from 'express';

import { AuthService } from '../../services/auth.service';

@Controller('/api/auth/logout')
export class LogoutController {
  constructor(private readonly authService: AuthService) {}

  @Post()
  @HttpCode(HttpStatus.OK)
  async invoke(@Req() req: Request, @Res({ passthrough: true }) res: Response) {
    const refreshToken = req.cookies?.refresh_token;
    if (refreshToken) {
      await this.authService.deleteRefreshToken(refreshToken);
    }

    this.authService.clearCookie(res, 'access_token');
    this.authService.clearCookie(res, 'refresh_token');

    return { data: null };
  }
}
