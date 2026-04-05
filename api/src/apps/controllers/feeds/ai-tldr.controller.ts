import {
  BadRequestException,
  Body,
  Controller,
  ForbiddenException,
  HttpCode,
  HttpStatus,
  Post,
  Res,
  UnauthorizedException,
  UseGuards,
} from '@nestjs/common';
import { IsNotEmpty, IsUrl } from 'class-validator';
import type { Response } from 'express';

import {
  type AuthUser,
  CurrentUser,
} from '../../../core/decorators/current-user.decorator';
import { OptionalAuthGuard } from '../../../core/guards/optional-auth.guard';
import { OpenRouterService } from '../../../core/services/external/openrouter.service';
import { CreditService } from '../../../users/services/credit.service';

const WHITELISTED_EMAILS = ['irvingdinh@gmail.com'];
const CREDIT_COST = 1;

class AiTldrDto {
  @IsUrl()
  @IsNotEmpty()
  url: string;
}

function stripHtmlToText(html: string): string {
  // Remove script and style blocks
  let text = html.replace(/<script[^>]*>[\s\S]*?<\/script>/gi, '');
  text = text.replace(/<style[^>]*>[\s\S]*?<\/style>/gi, '');
  text = text.replace(/<nav[^>]*>[\s\S]*?<\/nav>/gi, '');
  text = text.replace(/<header[^>]*>[\s\S]*?<\/header>/gi, '');
  text = text.replace(/<footer[^>]*>[\s\S]*?<\/footer>/gi, '');

  // Replace block-level tags with newlines
  text = text.replace(/<\/(p|div|h[1-6]|li|br|tr)>/gi, '\n');
  text = text.replace(/<br\s*\/?>/gi, '\n');

  // Strip remaining tags
  text = text.replace(/<[^>]+>/g, ' ');

  // Decode common HTML entities
  text = text.replace(/&amp;/g, '&');
  text = text.replace(/&lt;/g, '<');
  text = text.replace(/&gt;/g, '>');
  text = text.replace(/&quot;/g, '"');
  text = text.replace(/&#39;/g, "'");
  text = text.replace(/&nbsp;/g, ' ');

  // Collapse whitespace
  text = text.replace(/[ \t]+/g, ' ');
  text = text.replace(/\n\s*\n/g, '\n');
  text = text.trim();

  // Truncate to ~8000 chars to stay within LLM context limits
  return text.slice(0, 8000);
}

@Controller('/api/apps/feeds')
@UseGuards(OptionalAuthGuard)
export class AiTldrController {
  constructor(
    private readonly openRouterService: OpenRouterService,
    private readonly creditService: CreditService,
  ) {}

  @Post('/ai-tldr')
  @HttpCode(HttpStatus.OK)
  async invoke(
    @Body() dto: AiTldrDto,
    @CurrentUser() user: AuthUser | null,
    @Res() res: Response,
  ) {
    if (!user) {
      throw new UnauthorizedException('Authentication required');
    }

    if (!WHITELISTED_EMAILS.includes(user.email)) {
      throw new ForbiddenException('Not authorized');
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

    // Fetch and extract page content
    let pageText: string;
    try {
      const response = await fetch(dto.url, {
        headers: {
          'User-Agent':
            'Mozilla/5.0 (compatible; MiloticBot/1.0; +https://irv.sh)',
          Accept: 'text/html',
        },
        signal: AbortSignal.timeout(15_000),
      });

      if (!response.ok) {
        throw new BadRequestException('Failed to fetch the URL');
      }

      const html = await response.text();
      pageText = stripHtmlToText(html);

      if (pageText.length < 50) {
        throw new BadRequestException(
          'Could not extract enough content from the URL',
        );
      }
    } catch (error) {
      if (error instanceof BadRequestException) throw error;
      throw new BadRequestException('Failed to fetch the URL');
    }

    // Generate TLDR via OpenRouter
    try {
      const stream = this.openRouterService.chatStream({
        model: 'google/gemini-2.0-flash-001',
        messages: [
          {
            role: 'system',
            content:
              'You are a concise summarizer. Given the text content of a web page, write a TLDR summary in 2-3 sentences. Focus on the key insight or takeaway. Be direct, no filler. Do not start with "TLDR:" or "This article" — just state the summary. Output plain text only, no markdown.',
          },
          { role: 'user', content: pageText },
        ],
        temperature: 0.3,
        max_tokens: 256,
      });

      let tldr = '';
      for await (const chunk of stream) {
        tldr += chunk;
      }

      res.json({ data: { tldr: tldr.trim() } });
    } catch {
      res.status(500).json({ error: 'Failed to generate TLDR' });
    }
  }
}
