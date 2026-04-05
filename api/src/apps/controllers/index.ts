import { aiControllers } from './ai';
import { feedsControllers } from './feeds';
import { pastesControllers } from './pastes';
import { urlsControllers } from './urls';

export const controllers = [
  ...aiControllers,
  ...feedsControllers,
  ...pastesControllers,
  ...urlsControllers,
];
