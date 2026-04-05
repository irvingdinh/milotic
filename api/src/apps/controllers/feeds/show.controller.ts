import {
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  NotFoundException,
  Param,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { FeedEntity } from '../../../core/entities/feed.entity';

@Controller('/api/apps/feeds/:id')
export class ShowController {
  constructor(
    @InjectRepository(FeedEntity)
    private readonly feedRepository: Repository<FeedEntity>,
  ) {}

  @Get()
  @HttpCode(HttpStatus.OK)
  async invoke(@Param('id') id: string) {
    const feed = await this.feedRepository.findOne({
      where: { id },
      relations: ['author'],
    });
    if (!feed) {
      throw new NotFoundException('Feed item not found');
    }

    return {
      data: {
        id: feed.id,
        url: feed.url,
        title: feed.title,
        tldr: feed.tldr,
        thumbnail_url: feed.thumbnail_url,
        author: {
          name: feed.author?.name ?? 'Unknown',
        },
        created_at: feed.created_at,
      },
    };
  }
}
