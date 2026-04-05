import {
  Body,
  Controller,
  ForbiddenException,
  HttpCode,
  HttpStatus,
  Post,
  UnauthorizedException,
  UseGuards,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { IsNotEmpty, IsOptional, IsString, IsUrl } from 'class-validator';
import { Repository } from 'typeorm';
import { uuidv7 } from 'uuidv7';

import {
  type AuthUser,
  CurrentUser,
} from '../../../core/decorators/current-user.decorator';
import { FeedEntity } from '../../../core/entities/feed.entity';
import { OptionalAuthGuard } from '../../../core/guards/optional-auth.guard';

const WHITELISTED_EMAILS = ['irvingdinh@gmail.com'];

class StoreFeedDto {
  @IsUrl()
  @IsNotEmpty()
  url: string;

  @IsString()
  @IsNotEmpty()
  title: string;

  @IsString()
  @IsNotEmpty()
  tldr: string;

  @IsString()
  @IsOptional()
  thumbnail_url?: string;
}

@Controller('/api/apps/feeds')
@UseGuards(OptionalAuthGuard)
export class StoreController {
  constructor(
    @InjectRepository(FeedEntity)
    private readonly feedRepository: Repository<FeedEntity>,
  ) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  async invoke(
    @Body() dto: StoreFeedDto,
    @CurrentUser() user: AuthUser | null,
  ) {
    if (!user) {
      throw new UnauthorizedException('Authentication required');
    }

    if (!WHITELISTED_EMAILS.includes(user.email)) {
      throw new ForbiddenException('Not authorized to create feed items');
    }

    const feed = this.feedRepository.create({
      id: uuidv7(),
      url: dto.url,
      title: dto.title,
      tldr: dto.tldr,
      thumbnail_url: dto.thumbnail_url ?? null,
      author_id: user.id,
    });
    const saved = await this.feedRepository.save(feed);

    return {
      data: {
        id: saved.id,
        url: saved.url,
        title: saved.title,
        tldr: saved.tldr,
        thumbnail_url: saved.thumbnail_url,
        created_at: saved.created_at,
      },
    };
  }
}
