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
import {
  type FindOptionsWhere,
  IsNull,
  Like,
  MoreThan,
  Or,
  Repository,
} from 'typeorm';

import {
  type AuthUser,
  CurrentUser,
} from '../../../core/decorators/current-user.decorator';
import { PasteEntity } from '../../../core/entities/paste.entity';
import { OptionalAuthGuard } from '../../../core/guards/optional-auth.guard';

const PER_PAGE = 25;

@Controller('/api/apps/pastes')
@UseGuards(OptionalAuthGuard)
export class IndexController {
  constructor(
    @InjectRepository(PasteEntity)
    private readonly pasteRepository: Repository<PasteEntity>,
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

    const where: FindOptionsWhere<PasteEntity> = {
      user_id: user.id,
      is_burned: false,
      expires_at: Or(IsNull(), MoreThan(new Date())),
    };
    if (search) {
      where.title = Like(`%${search}%`);
    }

    const [items, total] = await this.pasteRepository.findAndCount({
      where,
      order: { created_at: 'DESC' },
      skip: (page - 1) * PER_PAGE,
      take: PER_PAGE,
    });

    return {
      data: items.map((item) => ({
        id: item.id,
        title: item.title,
        is_encrypted: item.is_encrypted,
        burn_after_reading: item.burn_after_reading,
        expires_at: item.expires_at,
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
