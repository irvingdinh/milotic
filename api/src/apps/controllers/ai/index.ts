import { AskController } from './ask.controller';
import { GrammarCheckController } from './grammar-check.controller';
import { ImproveWritingController } from './improve-writing.controller';
import { SynonymAcronymController } from './synonym-acronym.controller';
import { TranslationController } from './translation.controller';

export const aiControllers = [
  AskController,
  GrammarCheckController,
  ImproveWritingController,
  SynonymAcronymController,
  TranslationController,
];
