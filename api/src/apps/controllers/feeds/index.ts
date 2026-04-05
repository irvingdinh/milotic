import { DestroyController } from './destroy.controller';
import { IndexController } from './index.controller';
import { OgController } from './og.controller';
import { ShowController } from './show.controller';
import { StoreController } from './store.controller';

export const feedsControllers = [
  OgController,
  IndexController,
  ShowController,
  StoreController,
  DestroyController,
];
