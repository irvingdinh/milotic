import { anonymousUsageControllers } from './anonymous-usage';
import { authControllers } from './auth';
import { creditsControllers } from './credits';

export const controllers = [
  ...anonymousUsageControllers,
  ...authControllers,
  ...creditsControllers,
];
