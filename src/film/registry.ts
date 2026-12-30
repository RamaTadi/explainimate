import type { Film } from './types';
import { film as blueprint } from './styles/blueprint';
import { film as circuit } from './styles/circuit';
import { film as isometric } from './styles/isometric';
import { film as sketchbook } from './styles/sketchbook';
import { film as city } from './styles/city';
import { film as terminal } from './styles/terminal';
import { film as cosmos } from './styles/cosmos';
import { film as mixpaper } from './styles/mixpaper';
import { film as mixnight } from './styles/mixnight';
import { film as mixclay } from './styles/mixclay';

/** The intro styles (three merged ones first, then the original seven), in picker order. Each lives alone in src/film/styles/<id>/. */
export const FILMS: Film[] = [mixpaper, mixnight, mixclay, blueprint, circuit, isometric, sketchbook, city, terminal, cosmos];
export const filmById = (id: string) => FILMS.find((f) => f.id === id);
