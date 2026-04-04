import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { CoreModule } from '../core/core.module';
import { RefreshTokenEntity } from '../core/entities/refresh-token.entity';
import { UserEntity } from '../core/entities/user.entity';
import { controllers } from './controllers';
import { AuthService } from './services/auth.service';
import { UserService } from './services/user.service';

@Module({
  imports: [
    CoreModule,
    TypeOrmModule.forFeature([UserEntity, RefreshTokenEntity]),
  ],
  controllers: [...controllers],
  providers: [AuthService, UserService],
})
export class UsersModule {}
