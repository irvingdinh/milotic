import {
  Controller,
  Get,
  HttpCode,
  HttpStatus,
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
export class IndexController {
  constructor(
    @InjectRepository(AiCommandEntity)
    private readonly aiCommandRepository: Repository<AiCommandEntity>,
  ) {}

  @Get()
  @HttpCode(HttpStatus.OK)
  async invoke(@CurrentUser() user: AuthUser | null) {
    if (!user) {
      throw new UnauthorizedException('Authentication required');
    }

    const items = await this.aiCommandRepository.find({
      where: { user_id: user.id },
      order: { created_at: 'DESC' },
    });

    return {
      data: items.map((item) => ({
        id: item.id,
        name: item.name,
        icon: item.icon,
        system_prompt: item.system_prompt,
        created_at: item.created_at,
        updated_at: item.updated_at,
      })),
    };
  }
}
