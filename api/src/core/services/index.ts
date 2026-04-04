import { externalServices } from './external';
import { HashService } from './hash.service';

export const services = [...externalServices, HashService];
