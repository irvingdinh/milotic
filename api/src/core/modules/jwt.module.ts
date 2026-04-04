import { ConfigService } from '@nestjs/config';
import { JwtModule } from '@nestjs/jwt';

import { AppConfig } from '../config/config';

export const jwtModule = JwtModule.registerAsync({
  inject: [ConfigService],
  useFactory: (configService: ConfigService) => {
    const config = configService.get<AppConfig>('root')!;
    return {
      secret: config.jwt.secret,
      signOptions: { expiresIn: config.jwt.accessTokenExpiresIn },
    };
  },
});
