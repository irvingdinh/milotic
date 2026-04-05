import {
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  NotFoundException,
  Param,
  UnauthorizedException,
  UseGuards,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import {
  type AuthUser,
  CurrentUser,
} from '../../../core/decorators/current-user.decorator';
import { AiCommandEntity } from '../../../core/entities/ai-command.entity';
import { OptionalAuthGuard } from '../../../core/guards/optional-auth.guard';

@Controller('/api/apps/ai/commands')
@UseGuards(OptionalAuthGuard)
export class ShowController {
  constructor(
    @InjectRepository(AiCommandEntity)
    private readonly aiCommandRepository: Repository<AiCommandEntity>,
  ) {}

  @Get(':id')
  @HttpCode(HttpStatus.OK)
  async invoke(@Param('id') id: string, @CurrentUser() user: AuthUser | null) {
    if (!user) {
      throw new UnauthorizedException('Authentication required');
    }

    const item = await this.aiCommandRepository.findOneBy({
      id,
      user_id: user.id,
    });
    if (!item) {
      throw new NotFoundException('AI command not found');
    }

    return {
      data: {
        id: item.id,
        name: item.name,
        icon: item.icon,
        system_prompt: item.system_prompt,
        created_at: item.created_at,
        updated_at: item.updated_at,
      },
    };
  }
}
