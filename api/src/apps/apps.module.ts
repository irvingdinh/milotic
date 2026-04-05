import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { CoreModule } from '../core/core.module';
import { FeedEntity } from '../core/entities/feed.entity';
import { PasteEntity } from '../core/entities/paste.entity';
import { UrlEntity } from '../core/entities/url.entity';
import { UsersModule } from '../users/users.module';
import { controllers } from './controllers';

@Module({
  imports: [
    CoreModule,
    UsersModule,
    TypeOrmModule.forFeature([FeedEntity, PasteEntity, UrlEntity]),
  ],
  controllers: [...controllers],
})
export class AppsModule {}
