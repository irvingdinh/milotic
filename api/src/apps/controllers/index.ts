import { aiControllers } from './ai';
import { aiCommandsControllers } from './ai-commands';
import { feedsControllers } from './feeds';
import { pastesControllers } from './pastes';
import { urlsControllers } from './urls';

export const controllers = [
  ...aiControllers,
  ...aiCommandsControllers,
  ...feedsControllers,
  ...pastesControllers,
  ...urlsControllers,
];
