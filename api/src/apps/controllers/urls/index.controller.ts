import {
  Controller,
  DefaultValuePipe,
  Get,
  HttpCode,
  HttpStatus,
  ParseIntPipe,
  Query,
  UseGuards,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { type FindOptionsWhere, Like, Repository } from 'typeorm';

import {
  type AuthUser,
  CurrentUser,
} from '../../../core/decorators/current-user.decorator';
import { UrlEntity } from '../../../core/entities/url.entity';
import { OptionalAuthGuard } from '../../../core/guards/optional-auth.guard';

const PER_PAGE = 25;

@Controller('/api/apps/urls')
@UseGuards(OptionalAuthGuard)
export class IndexController {
  constructor(
    @InjectRepository(UrlEntity)
    private readonly urlRepository: Repository<UrlEntity>,
  ) {}

  @Get()
  @HttpCode(HttpStatus.OK)
  async invoke(
    @CurrentUser() user: AuthUser | null,
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number,
    @Query('search') search?: string,
  ) {
    if (!user) {
      return {
        data: [],
        meta: { page: 1, per_page: PER_PAGE, total: 0, total_pages: 0 },
      };
    }

    page = Math.max(1, page);

    const where: FindOptionsWhere<UrlEntity> = {
      user_id: user.id,
    };
    if (search) {
      where.slug = Like(`%${search}%`);
    }

    const [items, total] = await this.urlRepository.findAndCount({
      where,
      order: { created_at: 'DESC' },
      skip: (page - 1) * PER_PAGE,
      take: PER_PAGE,
    });

    return {
      data: items.map((item) => ({
        id: item.id,
        slug: item.slug,
        url: item.url,
        user_id: item.user_id,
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
