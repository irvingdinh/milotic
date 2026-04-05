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

class TranslationDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(10000)
  text: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(50)
  targetLanguage: string;
}

const CREDIT_COST = 1;

const SYSTEM_PROMPT = `You are an expert translator. Translate the given text into the specified target language.

Rules:
- Translate accurately while preserving the original meaning and tone
- Use natural, fluent phrasing in the target language — not word-for-word translation
- Preserve formatting (paragraphs, line breaks, lists) from the original
- Return ONLY the translated text — no explanations, no commentary, no "Here's the translation:"
- If the text is already in the target language, return it unchanged`;

@Controller('/api/apps/ai')
@UseGuards(OptionalAuthGuard)
export class TranslationController {
  constructor(
    private readonly openRouterService: OpenRouterService,
    private readonly creditService: CreditService,
  ) {}

  @Post('/translate')
  async invoke(
    @Body() dto: TranslationDto,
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
          {
            role: 'user',
            content: `Translate the following text into ${dto.targetLanguage}:\n\n${dto.text}`,
          },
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
