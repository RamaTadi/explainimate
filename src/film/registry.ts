import type { Film } from './types';
import { film as dsa } from './styles/dsa';

/** The films shown under In-depth, in picker order. */
export const FILMS: Film[] = [dsa];
export const filmById = (id: string) => FILMS.find((f) => f.id === id);
