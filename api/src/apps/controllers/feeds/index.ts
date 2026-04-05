import { AiTldrController } from './ai-tldr.controller';
import { DestroyController } from './destroy.controller';
import { IndexController } from './index.controller';
import { OgController } from './og.controller';
import { ShowController } from './show.controller';
import { StoreController } from './store.controller';

export const feedsControllers = [
  AiTldrController,
  OgController,
  IndexController,
  ShowController,
  StoreController,
  DestroyController,
];
