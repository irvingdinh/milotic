import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { CoreModule } from '../core/core.module';
import { UrlEntity } from '../core/entities/url.entity';
import { UsersModule } from '../users/users.module';
import { controllers } from './controllers';

@Module({
  imports: [CoreModule, UsersModule, TypeOrmModule.forFeature([UrlEntity])],
  controllers: [...controllers],
})
export class AppsModule {}
