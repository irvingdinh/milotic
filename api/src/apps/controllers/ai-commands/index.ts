import { DestroyController } from './destroy.controller';
import { IndexController } from './index.controller';
import { RunController } from './run.controller';
import { ShowController } from './show.controller';
import { StoreController } from './store.controller';
import { UpdateController } from './update.controller';

export const aiCommandsControllers = [
  IndexController,
  ShowController,
  StoreController,
  UpdateController,
  DestroyController,
  RunController,
];
