import {
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  UnauthorizedException,
  UseGuards,
} from '@nestjs/common';

import {
  AuthUser,
  CurrentUser,
} from '../../../core/decorators/current-user.decorator';
import { OptionalAuthGuard } from '../../../core/guards/optional-auth.guard';
import { CreditService } from '../../services/credit.service';

@Controller('/api/credits')
@UseGuards(OptionalAuthGuard)
export class IndexController {
  constructor(private readonly creditService: CreditService) {}

  @Get()
  @HttpCode(HttpStatus.OK)
  async invoke(@CurrentUser() user: AuthUser | null) {
    if (!user) {
      throw new UnauthorizedException();
    }

    const credit = await this.creditService.getBalance(user.id, user.email);

    return {
      data: {
        balance: credit.balance,
        last_refill_at: credit.last_refill_at,
      },
    };
  }
}
