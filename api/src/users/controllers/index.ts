import { authControllers } from './auth';
import { creditsControllers } from './credits';

export const controllers = [...authControllers, ...creditsControllers];
