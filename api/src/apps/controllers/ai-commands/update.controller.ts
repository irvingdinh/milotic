import {
  Body,
  Controller,
  HttpCode,
  HttpStatus,
  NotFoundException,
  Param,
  Patch,
  UnauthorizedException,
  UseGuards,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { IsOptional, IsString, MaxLength } from 'class-validator';
import { Repository } from 'typeorm';

import {
  type AuthUser,
  CurrentUser,
} from '../../../core/decorators/current-user.decorator';
import { AiCommandEntity } from '../../../core/entities/ai-command.entity';
import { OptionalAuthGuard } from '../../../core/guards/optional-auth.guard';

class UpdateAiCommandDto {
  @IsString()
  @IsOptional()
  @MaxLength(100)
  name?: string;

  @IsString()
  @IsOptional()
  @MaxLength(10)
  icon?: string;

  @IsString()
  @IsOptional()
  @MaxLength(5000)
  system_prompt?: string;
}

@Controller('/api/apps/ai/commands')
@UseGuards(OptionalAuthGuard)
export class UpdateController {
  constructor(
    @InjectRepository(AiCommandEntity)
    private readonly aiCommandRepository: Repository<AiCommandEntity>,
  ) {}

  @Patch(':id')
  @HttpCode(HttpStatus.OK)
  async invoke(
    @Param('id') id: string,
    @Body() dto: UpdateAiCommandDto,
    @CurrentUser() user: AuthUser | null,
  ) {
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

    if (dto.name !== undefined) command.name = dto.name;
    if (dto.icon !== undefined) command.icon = dto.icon || null;
    if (dto.system_prompt !== undefined)
      command.system_prompt = dto.system_prompt;

    const saved = await this.aiCommandRepository.save(command);

    return {
      data: {
        id: saved.id,
        name: saved.name,
        icon: saved.icon,
        system_prompt: saved.system_prompt,
        created_at: saved.created_at,
        updated_at: saved.updated_at,
      },
    };
  }
}
