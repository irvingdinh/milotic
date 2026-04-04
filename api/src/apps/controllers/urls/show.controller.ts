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

import { UrlEntity } from '../../../core/entities/url.entity';

@Controller('/api/apps/urls/:slug')
export class ShowController {
  constructor(
    @InjectRepository(UrlEntity)
    private readonly urlRepo: Repository<UrlEntity>,
  ) {}

  @Get()
  @HttpCode(HttpStatus.OK)
  async invoke(@Param('slug') slug: string) {
    const entity = await this.urlRepo.findOneBy({ slug });
    if (!entity) {
      throw new NotFoundException('URL not found');
    }

    return {
      data: {
        id: entity.id,
        slug: entity.slug,
        url: entity.url,
        created_at: entity.created_at,
      },
    };
  }
}
