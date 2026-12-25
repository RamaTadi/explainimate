import type { SceneFactory } from '../kit';
import { dawn } from './dawn';
import { home } from './home';
import { concepts } from './concepts';
import { coreCs } from './core-cs';
import { dataEngineering } from './data-engineering';
import { systemDesign } from './system-design';
import { aws } from './aws';
import { python } from './python';
import { sql } from './sql';
import { ml } from './ml';
import { genai } from './genai';
import { dsa } from './dsa';
import { quiz } from './quiz';
import { leaderboard } from './leaderboard';
import { think } from './think';

/** Subject scenes are keyed by the subject's folder name under content/. */
export const SCENES = {
  today: dawn, home, concepts, quiz, leaderboard, think, python, sql, ml, genai, dsa, aws,
  'core-cs': coreCs, 'data-engineering': dataEngineering, 'system-design': systemDesign,
} satisfies Record<string, SceneFactory>;
export type SceneId = keyof typeof SCENES;
/** The colour of the light, as a design token. Subjects next to each other differ; the rest use the app's accent. */
export const LIGHT: Partial<Record<SceneId, string>> = {
  concepts: '--c-info', python: '--c-success', sql: '--c-warning', genai: '--c-success', dsa: '--c-info', 'data-engineering': '--c-info', 'system-design': '--c-warning', quiz: '--c-warning', leaderboard: '--c-warning',
};
