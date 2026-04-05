import { AnonymousUsageService } from './anonymous-usage.service';
import { externalServices } from './external';
import { HashService } from './hash.service';

export const services = [
  ...externalServices,
  AnonymousUsageService,
  HashService,
];
