import {
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Req,
  Res,
} from '@nestjs/common';
import type { Request, Response } from 'express';

import { AnonymousUsageService } from '../../../core/services/anonymous-usage.service';

@Controller('/api/anonymous-usage')
export class IndexController {
  constructor(private readonly anonymousUsageService: AnonymousUsageService) {}

  @Get()
  @HttpCode(HttpStatus.OK)
  invoke(@Req() req: Request, @Res({ passthrough: true }) res: Response) {
    const sessionId = this.anonymousUsageService.resolveSessionId(req, res);
    const usage = this.anonymousUsageService.getRemaining(sessionId);

    return {
      data: {
        remaining: usage.remaining,
        total: usage.total,
      },
    };
  }
}
