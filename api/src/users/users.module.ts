import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { CoreModule } from '../core/core.module';
import { CreditEntity } from '../core/entities/credit.entity';
import { RefreshTokenEntity } from '../core/entities/refresh-token.entity';
import { UserEntity } from '../core/entities/user.entity';
import { controllers } from './controllers';
import { AuthService } from './services/auth.service';
import { CreditService } from './services/credit.service';
import { UserService } from './services/user.service';

@Module({
  imports: [
    CoreModule,
    TypeOrmModule.forFeature([UserEntity, RefreshTokenEntity, CreditEntity]),
  ],
  controllers: [...controllers],
  providers: [AuthService, CreditService, UserService],
  exports: [CreditService],
})
export class UsersModule {}
