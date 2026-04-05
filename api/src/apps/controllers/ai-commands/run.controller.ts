import {
  Body,
  Controller,
  NotFoundException,
  Param,
  Post,
  Res,
  UseGuards,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { IsNotEmpty, IsString, MaxLength } from 'class-validator';
import type { Response } from 'express';
import { Repository } from 'typeorm';

import {
  type AuthUser,
  CurrentUser,
} from '../../../core/decorators/current-user.decorator';
import { AiCommandEntity } from '../../../core/entities/ai-command.entity';
import { OptionalAuthGuard } from '../../../core/guards/optional-auth.guard';
import { OpenRouterService } from '../../../core/services/external/openrouter.service';
import { CreditService } from '../../../users/services/credit.service';

class RunAiCommandDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(10000)
  text: string;
}

const CREDIT_COST = 1;

@Controller('/api/apps/ai/commands')
@UseGuards(OptionalAuthGuard)
export class RunController {
  constructor(
    @InjectRepository(AiCommandEntity)
    private readonly aiCommandRepository: Repository<AiCommandEntity>,
    private readonly openRouterService: OpenRouterService,
    private readonly creditService: CreditService,
  ) {}

  @Post(':id/run')
  async invoke(
    @Param('id') id: string,
    @Body() dto: RunAiCommandDto,
    @CurrentUser() user: AuthUser | null,
    @Res() res: Response,
  ) {
    if (!user) {
      res.status(401).json({ error: 'Authentication required' });
      return;
    }

    const command = await this.aiCommandRepository.findOneBy({
      id,
      user_id: user.id,
    });
    if (!command) {
      throw new NotFoundException('AI command not found');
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
          { role: 'system', content: command.system_prompt },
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
