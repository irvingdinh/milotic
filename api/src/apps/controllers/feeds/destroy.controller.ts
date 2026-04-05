import {
  Controller,
  Delete,
  ForbiddenException,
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
import { FeedEntity } from '../../../core/entities/feed.entity';
import { OptionalAuthGuard } from '../../../core/guards/optional-auth.guard';

@Controller('/api/apps/feeds/:id')
@UseGuards(OptionalAuthGuard)
export class DestroyController {
  constructor(
    @InjectRepository(FeedEntity)
    private readonly feedRepository: Repository<FeedEntity>,
  ) {}

  @Delete()
  @HttpCode(HttpStatus.NO_CONTENT)
  async invoke(@Param('id') id: string, @CurrentUser() user: AuthUser | null) {
    if (!user) {
      throw new UnauthorizedException('Authentication required');
    }

    const feed = await this.feedRepository.findOneBy({ id });
    if (!feed) {
      throw new NotFoundException('Feed item not found');
    }

    if (feed.author_id !== user.id) {
      throw new ForbiddenException('Not authorized to delete this feed item');
    }

    await this.feedRepository.remove(feed);
  }
}
