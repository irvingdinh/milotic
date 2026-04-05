import { Body, Controller, Post, Req, Res, UseGuards } from '@nestjs/common';
import { IsNotEmpty, IsString, MaxLength } from 'class-validator';
import type { Request, Response } from 'express';

import {
  type AuthUser,
  CurrentUser,
} from '../../../core/decorators/current-user.decorator';
import { OptionalAuthGuard } from '../../../core/guards/optional-auth.guard';
import { AnonymousUsageService } from '../../../core/services/anonymous-usage.service';
import { OpenRouterService } from '../../../core/services/external/openrouter.service';
import { CreditService } from '../../../users/services/credit.service';

class AskDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(10000)
  question: string;
}

const CREDIT_COST = 1;

@Controller('/api/apps/ai')
@UseGuards(OptionalAuthGuard)
export class AskController {
  constructor(
    private readonly openRouterService: OpenRouterService,
    private readonly creditService: CreditService,
    private readonly anonymousUsageService: AnonymousUsageService,
  ) {}

  @Post('/ask')
  async invoke(
    @Body() dto: AskDto,
    @CurrentUser() user: AuthUser | null,
    @Req() req: Request,
    @Res() res: Response,
  ) {
    if (user) {
      const consumed = await this.creditService.consume(
        user.id,
        user.email,
        CREDIT_COST,
      );
      if (!consumed.success) {
        res
          .status(402)
          .json({ error: 'Insufficient credits', balance: consumed.balance });
        return;
      }
    } else {
      const sessionId = this.anonymousUsageService.resolveSessionId(req, res);
      const consumed = this.anonymousUsageService.consume(sessionId);
      if (!consumed.success) {
        res.status(402).json({
          error: 'Free tries exhausted. Sign in for 100 daily credits.',
        });
        return;
      }
    }

    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection', 'keep-alive');

    try {
      const stream = this.openRouterService.chatStream({
        model: 'google/gemini-2.0-flash-001',
        messages: [
          {
            role: 'system',
            content:
              'You are a helpful assistant. Answer concisely and clearly. Use markdown formatting when appropriate.',
          },
          { role: 'user', content: dto.question },
        ],
      });

      for await (const chunk of stream) {
        res.write(`data: ${JSON.stringify({ content: chunk })}\n\n`);
      }
      res.write('data: [DONE]\n\n');
    } catch {
      res.write(
        `data: ${JSON.stringify({ error: 'Failed to generate response' })}\n\n`,
      );
    }
    res.end();
  }
}
