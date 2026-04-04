import {
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  NotFoundException,
  Param,
  UseGuards,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import {
  type AuthUser,
  CurrentUser,
} from '../../../core/decorators/current-user.decorator';
import { PasteEntity } from '../../../core/entities/paste.entity';
import { UrlEntity } from '../../../core/entities/url.entity';
import { OptionalAuthGuard } from '../../../core/guards/optional-auth.guard';

@Controller('/api/apps/pastes/:id')
@UseGuards(OptionalAuthGuard)
export class ShowController {
  constructor(
    @InjectRepository(PasteEntity)
    private readonly pasteRepository: Repository<PasteEntity>,
    @InjectRepository(UrlEntity)
    private readonly urlRepository: Repository<UrlEntity>,
  ) {}

  @Get()
  @HttpCode(HttpStatus.OK)
  async invoke(@Param('id') id: string, @CurrentUser() user: AuthUser | null) {
    const paste = await this.pasteRepository.findOneBy({ id });
    if (!paste) {
      throw new NotFoundException('Paste not found');
    }

    // Check expiry
    if (paste.expires_at && paste.expires_at < new Date()) {
      throw new NotFoundException('Paste has expired');
    }

    // If already burned, return metadata without body
    if (paste.is_burned) {
      return {
        data: {
          id: paste.id,
          title: paste.title,
          body: null,
          is_encrypted: paste.is_encrypted,
          encryption_metadata: null,
          expires_at: paste.expires_at,
          burn_after_reading: paste.burn_after_reading,
          is_burned: true,
          created_at: paste.created_at,
          short_url: null,
        },
      };
    }

    // Burn logic: if burn_after_reading and viewer is not the owner
    if (paste.burn_after_reading) {
      const isOwner = paste.user_id && user?.id === paste.user_id;
      if (!isOwner) {
        // Nullify url_id first to avoid FK constraint, then delete the URL
        const urlIdToDelete = paste.url_id;
        paste.is_burned = true;
        paste.url_id = null;
        await this.pasteRepository.save(paste);

        if (urlIdToDelete) {
          await this.urlRepository.delete({ id: urlIdToDelete });
        }
      }
    }

    // Load associated URL for the short link slug
    let shortUrl: { slug: string } | null = null;
    if (paste.url_id) {
      const urlEntity = await this.urlRepository.findOneBy({
        id: paste.url_id,
      });
      if (urlEntity) {
        shortUrl = { slug: urlEntity.slug };
      }
    }

    return {
      data: {
        id: paste.id,
        title: paste.title,
        body: paste.body,
        is_encrypted: paste.is_encrypted,
        encryption_metadata: paste.encryption_metadata,
        expires_at: paste.expires_at,
        burn_after_reading: paste.burn_after_reading,
        is_burned: paste.is_burned,
        created_at: paste.created_at,
        short_url: shortUrl,
      },
    };
  }
}
