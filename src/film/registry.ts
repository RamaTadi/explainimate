import type { Film } from './types';
import { film as blueprint } from './styles/blueprint';
import { film as circuit } from './styles/circuit';
import { film as isometric } from './styles/isometric';
import { film as sketchbook } from './styles/sketchbook';
import { film as city } from './styles/city';
import { film as terminal } from './styles/terminal';
import { film as cosmos } from './styles/cosmos';

/** The seven intro styles, in picker order. Each lives alone in src/film/styles/<id>/. */
export const FILMS: Film[] = [blueprint, circuit, isometric, sketchbook, city, terminal, cosmos];
export const filmById = (id: string) => FILMS.find((f) => f.id === id);
