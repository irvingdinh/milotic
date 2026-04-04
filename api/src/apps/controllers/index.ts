import { pastesControllers } from './pastes';
import { urlsControllers } from './urls';

export const controllers = [...pastesControllers, ...urlsControllers];
