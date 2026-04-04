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
import {
  IsBoolean,
  IsISO8601,
  IsNotEmpty,
  IsOptional,
  IsString,
} from 'class-validator';
import { randomBytes, randomUUID } from 'crypto';
import { Repository } from 'typeorm';
import { uuidv7 } from 'uuidv7';

import {
  type AuthUser,
  CurrentUser,
} from '../../../core/decorators/current-user.decorator';
import { PasteEntity } from '../../../core/entities/paste.entity';
import { UrlEntity } from '../../../core/entities/url.entity';
import { OptionalAuthGuard } from '../../../core/guards/optional-auth.guard';

class StorePasteDto {
  @IsString()
  @IsOptional()
  title?: string;

  @IsString()
  @IsNotEmpty()
  body: string;

  @IsBoolean()
  @IsOptional()
  is_encrypted?: boolean;

  @IsString()
  @IsOptional()
  encryption_metadata?: string;

  @IsISO8601()
  @IsOptional()
  expires_at?: string;

  @IsBoolean()
  @IsOptional()
  burn_after_reading?: boolean;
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

@Controller('/api/apps/pastes')
@UseGuards(OptionalAuthGuard)
export class StoreController {
  constructor(
    @InjectRepository(PasteEntity)
    private readonly pasteRepository: Repository<PasteEntity>,
    @InjectRepository(UrlEntity)
    private readonly urlRepository: Repository<UrlEntity>,
  ) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  async invoke(
    @Body() dto: StorePasteDto,
    @CurrentUser() user: AuthUser | null,
  ) {
    const pasteId = uuidv7();

    // Create URL record first (with slug retry logic)
    let savedUrl: UrlEntity | null = null;
    for (let attempt = 0; attempt < MAX_RETRIES; attempt++) {
      try {
        const urlEntity = this.urlRepository.create({
          id: randomUUID(),
          slug: generateSlug(),
          url: `/app/pastes/${pasteId}`,
          user_id: user?.id ?? null,
        });
        savedUrl = await this.urlRepository.save(urlEntity);
        break;
      } catch (err: any) {
        const isUniqueViolation =
          err?.code === 'SQLITE_CONSTRAINT' ||
          err?.message?.includes('UNIQUE constraint failed');
        if (!isUniqueViolation || attempt === MAX_RETRIES - 1) {
          throw err;
        }
      }
    }

    if (!savedUrl) {
      throw new InternalServerErrorException('Failed to generate unique slug');
    }

    const paste = this.pasteRepository.create({
      id: pasteId,
      title: dto.title || 'Untitled',
      body: dto.body,
      is_encrypted: dto.is_encrypted ?? false,
      encryption_metadata: dto.encryption_metadata ?? null,
      user_id: user?.id ?? null,
      url_id: savedUrl.id,
      expires_at: dto.expires_at ? new Date(dto.expires_at) : null,
      burn_after_reading: dto.burn_after_reading ?? false,
      is_burned: false,
    });
    const saved = await this.pasteRepository.save(paste);

    return {
      data: {
        paste: {
          id: saved.id,
          title: saved.title,
          is_encrypted: saved.is_encrypted,
          expires_at: saved.expires_at,
          burn_after_reading: saved.burn_after_reading,
          created_at: saved.created_at,
        },
        short_url: {
          slug: savedUrl.slug,
        },
      },
    };
  }
}
