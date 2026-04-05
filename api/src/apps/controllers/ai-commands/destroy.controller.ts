import {
  Controller,
  Delete,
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
export class DestroyController {
  constructor(
    @InjectRepository(AiCommandEntity)
    private readonly aiCommandRepository: Repository<AiCommandEntity>,
  ) {}

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  async invoke(@Param('id') id: string, @CurrentUser() user: AuthUser | null) {
    if (!user) {
      throw new UnauthorizedException('Authentication required');
    }

    const command = await this.aiCommandRepository.findOneBy({
      id,
      user_id: user.id,
    });
    if (!command) {
      throw new NotFoundException('AI command not found');
    }

    await this.aiCommandRepository.remove(command);
  }
}
