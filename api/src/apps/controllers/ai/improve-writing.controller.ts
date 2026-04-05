import { Body, Controller, Post, Res, UseGuards } from '@nestjs/common';
import { IsNotEmpty, IsString, MaxLength } from 'class-validator';
import type { Response } from 'express';

import {
  type AuthUser,
  CurrentUser,
} from '../../../core/decorators/current-user.decorator';
import { OptionalAuthGuard } from '../../../core/guards/optional-auth.guard';
import { OpenRouterService } from '../../../core/services/external/openrouter.service';
import { CreditService } from '../../../users/services/credit.service';

class ImproveWritingDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(10000)
  text: string;
}

const CREDIT_COST = 1;

const SYSTEM_PROMPT = `You are an expert writing editor. Your job is to improve the given text by:
- Fixing grammar and punctuation
- Improving clarity and readability
- Enhancing flow and coherence
- Making the writing more polished and professional

Rules:
- Keep the original meaning, tone, and intent
- Preserve the original language (do not translate)
- Return ONLY the improved text — no explanations, no commentary, no "Here's the improved version:"
- If the text is already well-written, make minimal changes`;

@Controller('/api/apps/ai')
@UseGuards(OptionalAuthGuard)
export class ImproveWritingController {
  constructor(
    private readonly openRouterService: OpenRouterService,
    private readonly creditService: CreditService,
  ) {}

  @Post('/improve-writing')
  async invoke(
    @Body() dto: ImproveWritingDto,
    @CurrentUser() user: AuthUser | null,
    @Res() res: Response,
  ) {
    if (!user) {
      res.status(401).json({ error: 'Authentication required' });
      return;
    }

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

    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection', 'keep-alive');

    try {
      const stream = this.openRouterService.chatStream({
        model: 'google/gemini-2.0-flash-001',
        messages: [
          { role: 'system', content: SYSTEM_PROMPT },
          { role: 'user', content: dto.text },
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
