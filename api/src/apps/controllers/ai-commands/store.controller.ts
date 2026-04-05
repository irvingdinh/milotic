import {
  Body,
  Controller,
  HttpCode,
  HttpStatus,
  Post,
  UnauthorizedException,
  UseGuards,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { IsNotEmpty, IsOptional, IsString, MaxLength } from 'class-validator';
import { Repository } from 'typeorm';
import { uuidv7 } from 'uuidv7';

import {
  type AuthUser,
  CurrentUser,
} from '../../../core/decorators/current-user.decorator';
import { AiCommandEntity } from '../../../core/entities/ai-command.entity';
import { OptionalAuthGuard } from '../../../core/guards/optional-auth.guard';

class StoreAiCommandDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  name: string;

  @IsString()
  @IsOptional()
  @MaxLength(10)
  icon?: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(5000)
  system_prompt: string;
}

@Controller('/api/apps/ai/commands')
@UseGuards(OptionalAuthGuard)
export class StoreController {
  constructor(
    @InjectRepository(AiCommandEntity)
    private readonly aiCommandRepository: Repository<AiCommandEntity>,
  ) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  async invoke(
    @Body() dto: StoreAiCommandDto,
    @CurrentUser() user: AuthUser | null,
  ) {
    if (!user) {
      throw new UnauthorizedException('Authentication required');
    }

    const command = this.aiCommandRepository.create({
      id: uuidv7(),
      name: dto.name,
      icon: dto.icon ?? null,
      system_prompt: dto.system_prompt,
      user_id: user.id,
    });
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
