import { Module } from '@nestjs/common';

import { jwtModule, modules } from './modules';
import { services } from './services';

@Module({
  imports: [...modules],
  providers: [...services],
  exports: [...services, jwtModule],
})
export class CoreModule {}
