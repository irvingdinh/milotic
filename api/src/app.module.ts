import { Module } from '@nestjs/common';

import { AppsModule } from './apps/apps.module';
import { CoreModule } from './core/core.module';
import { UsersModule } from './users/users.module';

@Module({
  imports: [AppsModule, CoreModule, UsersModule],
})
export class AppModule {}
