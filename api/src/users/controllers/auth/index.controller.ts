import {
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Req,
  Res,
} from '@nestjs/common';
import type { Request, Response } from 'express';

import { AuthService } from '../../services/auth.service';
import { CreditService } from '../../services/credit.service';

@Controller('/api/auth')
export class IndexController {
  constructor(
    private readonly authService: AuthService,
    private readonly creditService: CreditService,
  ) {}

  @Get()
  @HttpCode(HttpStatus.OK)
  async invoke(@Req() req: Request, @Res({ passthrough: true }) res: Response) {
    const accessToken = req.cookies?.access_token;
    const refreshToken = req.cookies?.refresh_token;

    const result = await this.authService.getCurrentUser(
      accessToken,
      refreshToken,
    );

    if (!result) {
      return { data: null };
    }

    if (result.newAccessToken) {
      res.cookie(
        'access_token',
        result.newAccessToken,
        this.authService.buildCookieOptions('access'),
      );
    }

    const { user } = result;
    const credit = await this.creditService.getBalance(user.id, user.email);

    return {
      data: {
        id: user.id,
        email: user.email,
        name: user.name,
        credits: credit.balance,
        created_at: user.created_at,
        updated_at: user.updated_at,
      },
    };
  }
}
