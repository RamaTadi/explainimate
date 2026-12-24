import type { PlaceFactory } from '../place';
import { aws } from './aws';
import { coreCs } from './core-cs';
import { dataEngineering } from './data-engineering';
import { dsa } from './dsa';
import { genai } from './genai';
import { home } from './home';
import { leaderboard } from './leaderboard';
import { ml } from './ml';
import { orbit } from './orbit';
import { python } from './python';
import { quiz } from './quiz';
import { sql } from './sql';
import { systemDesign } from './system-design';
import { think } from './think';

/** Subject places are keyed by the subject's folder name under content/. */
export const WORLDS = {
  home, orbit, quiz, leaderboard, think,
  python, sql, ml, dsa, genai, aws,
  'data-engineering': dataEngineering, 'core-cs': coreCs, 'system-design': systemDesign,
} satisfies Record<string, PlaceFactory>;
export type WorldId = keyof typeof WORLDS;
