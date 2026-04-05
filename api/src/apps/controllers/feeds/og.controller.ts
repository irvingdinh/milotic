import {
  BadRequestException,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Query,
  UnauthorizedException,
  UseGuards,
} from '@nestjs/common';

import {
  type AuthUser,
  CurrentUser,
} from '../../../core/decorators/current-user.decorator';
import { OptionalAuthGuard } from '../../../core/guards/optional-auth.guard';

interface OgMetadata {
  title: string | null;
  description: string | null;
  image: string | null;
}

function extractMetaContent(html: string, property: string): string | null {
  const patterns = [
    new RegExp(
      `<meta[^>]*property=["']${property}["'][^>]*content=["']([^"']*)["']`,
      'i',
    ),
    new RegExp(
      `<meta[^>]*content=["']([^"']*)["'][^>]*property=["']${property}["']`,
      'i',
    ),
  ];

  for (const pattern of patterns) {
    const match = html.match(pattern);
    if (match?.[1]) {
      return match[1];
    }
  }

  return null;
}

function extractTitle(html: string): string | null {
  const match = html.match(/<title[^>]*>([^<]*)<\/title>/i);
  return match?.[1]?.trim() ?? null;
}

@Controller('/api/apps/feeds/og')
@UseGuards(OptionalAuthGuard)
export class OgController {
  @Get()
  @HttpCode(HttpStatus.OK)
  async invoke(
    @Query('url') url: string,
    @CurrentUser() user: AuthUser | null,
  ) {
    if (!user) {
      throw new UnauthorizedException('Authentication required');
    }

    if (!url) {
      throw new BadRequestException('URL is required');
    }

    try {
      new URL(url);
    } catch {
      throw new BadRequestException('Invalid URL');
    }

    try {
      const response = await fetch(url, {
        headers: {
          'User-Agent':
            'Mozilla/5.0 (compatible; MiloticBot/1.0; +https://irv.sh)',
          Accept: 'text/html',
        },
        signal: AbortSignal.timeout(10_000),
      });

      if (!response.ok) {
        return { data: { title: null, description: null, image: null } };
      }

      const html = await response.text();
      const metadata: OgMetadata = {
        title:
          extractMetaContent(html, 'og:title') ?? extractTitle(html) ?? null,
        description:
          extractMetaContent(html, 'og:description') ??
          extractMetaContent(html, 'description') ??
          null,
        image: extractMetaContent(html, 'og:image') ?? null,
      };

      return { data: metadata };
    } catch {
      return { data: { title: null, description: null, image: null } };
    }
  }
}
