import { configModule } from './config.module';
import { eventEmitterModule } from './event-emitter.module';
import { jwtModule } from './jwt.module';
import { typeormForRoot } from './typeorm.module';

export { jwtModule };

export const modules = [
  configModule,
  eventEmitterModule,
  jwtModule,
  typeormForRoot,
];
