import {
  Controller,
  DefaultValuePipe,
  Get,
  HttpCode,
  HttpStatus,
  ParseIntPipe,
  Query,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { type FindOptionsWhere, Like, Repository } from 'typeorm';

import { FeedEntity } from '../../../core/entities/feed.entity';

const PER_PAGE = 20;

@Controller('/api/apps/feeds')
export class IndexController {
  constructor(
    @InjectRepository(FeedEntity)
    private readonly feedRepository: Repository<FeedEntity>,
  ) {}

  @Get()
  @HttpCode(HttpStatus.OK)
  async invoke(
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number,
    @Query('search') search?: string,
  ) {
    page = Math.max(1, page);

    const where: FindOptionsWhere<FeedEntity> = {};
    if (search) {
      where.title = Like(`%${search}%`);
    }

    const [items, total] = await this.feedRepository.findAndCount({
      where,
      relations: ['author'],
      order: { created_at: 'DESC' },
      skip: (page - 1) * PER_PAGE,
      take: PER_PAGE,
    });

    return {
      data: items.map((item) => ({
        id: item.id,
        url: item.url,
        title: item.title,
        tldr: item.tldr,
        thumbnail_url: item.thumbnail_url,
        author: {
          name: item.author?.name ?? 'Unknown',
        },
        created_at: item.created_at,
      })),
      meta: {
        page,
        per_page: PER_PAGE,
        total,
        total_pages: Math.ceil(total / PER_PAGE),
      },
    };
  }
}
