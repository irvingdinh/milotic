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

class SynonymAcronymDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(1000)
  text: string;
}

const CREDIT_COST = 1;

const SYSTEM_PROMPT = `You are a language reference assistant specializing in synonyms and acronyms.

When given input, determine whether it is:
1. A word or short phrase — provide synonyms, antonyms, and related words
2. An acronym or abbreviation — expand it and briefly explain what it means

Rules:
- For synonyms: list 5-10 alternatives grouped by similarity, with brief usage notes where helpful
- For acronyms: give the full expansion, a one-line explanation, and common context where it's used
- If the input could be both (e.g. "REST"), handle both meanings
- Keep output concise and scannable — use short lines, not paragraphs
- Do NOT repeat the input back as a heading or prefix
- Respond in the same language as the input when providing synonyms`;

@Controller('/api/apps/ai')
@UseGuards(OptionalAuthGuard)
export class SynonymAcronymController {
  constructor(
    private readonly openRouterService: OpenRouterService,
    private readonly creditService: CreditService,
    private readonly anonymousUsageService: AnonymousUsageService,
  ) {}

  @Post('/synonym-acronym')
  async invoke(
    @Body() dto: SynonymAcronymDto,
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
