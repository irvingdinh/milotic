import { feedsControllers } from './feeds';
import { pastesControllers } from './pastes';
import { urlsControllers } from './urls';

export const controllers = [
  ...feedsControllers,
  ...pastesControllers,
  ...urlsControllers,
];
