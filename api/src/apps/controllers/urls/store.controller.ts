import {
  Body,
  Controller,
  HttpCode,
  HttpStatus,
  InternalServerErrorException,
  Post,
  UseGuards,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { IsNotEmpty, IsUrl } from 'class-validator';
import { randomBytes, randomUUID } from 'crypto';
import { Repository } from 'typeorm';

import {
  type AuthUser,
  CurrentUser,
} from '../../../core/decorators/current-user.decorator';
import { UrlEntity } from '../../../core/entities/url.entity';
import { OptionalAuthGuard } from '../../../core/guards/optional-auth.guard';

class StoreUrlDto {
  @IsUrl({ require_protocol: true })
  @IsNotEmpty()
  url: string;
}

const SLUG_CHARS =
  'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
const SLUG_LENGTH = 8;
const MAX_RETRIES = 5;

function generateSlug(): string {
  const bytes = randomBytes(SLUG_LENGTH);
  let slug = '';
  for (let i = 0; i < SLUG_LENGTH; i++) {
    slug += SLUG_CHARS[bytes[i] % SLUG_CHARS.length];
  }
  return slug;
}

@Controller('/api/apps/urls')
@UseGuards(OptionalAuthGuard)
export class StoreController {
  constructor(
    @InjectRepository(UrlEntity)
    private readonly urlRepository: Repository<UrlEntity>,
  ) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  async invoke(@Body() dto: StoreUrlDto, @CurrentUser() user: AuthUser | null) {
    for (let attempt = 0; attempt < MAX_RETRIES; attempt++) {
      try {
        const entity = this.urlRepository.create({
          id: randomUUID(),
          slug: generateSlug(),
          url: dto.url,
          user_id: user?.id ?? null,
        });
        const saved = await this.urlRepository.save(entity);

        return {
          data: {
            id: saved.id,
            slug: saved.slug,
            url: saved.url,
            user_id: saved.user_id,
            created_at: saved.created_at,
          },
        };
      } catch (err: any) {
        const isUniqueViolation =
          err?.code === 'SQLITE_CONSTRAINT' ||
          err?.message?.includes('UNIQUE constraint failed');
        if (!isUniqueViolation || attempt === MAX_RETRIES - 1) {
          throw err;
        }
      }
    }

    throw new InternalServerErrorException('Failed to generate unique slug');
  }
}
