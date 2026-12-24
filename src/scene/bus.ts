/**
 * The only channel between React and the 3D background. Pages emit plain events;
 * the engine (loaded lazily, possibly never) listens. Emitting is always safe.
 */
export type SceneEvent =
  /** Quiz: an option was tapped. Must never say whether it is right. x/y are viewport pixels. */
  | { type: 'tap'; x: number; y: number }
  /** Quiz: the answer was revealed (after the confidence step). */
  | { type: 'reveal'; correct: boolean; x: number; y: number }
  /** Quiz: a question is on screen, so the pin field shows through the window under the options. */
  | { type: 'question'; open: boolean }
  /** Today: share of this session that is done, 0..1. Drives the height of the sun. */
  | { type: 'progress'; value: number }
  /** Concepts: bring this domain's plate forward (null = none). */
  | { type: 'plate'; index: number | null }
  /** Leaderboard: the board or the period changed, sweep the light once. */
  | { type: 'sweep' }
  /** The learner is reading or answering: ambient motion eases to a stop. */
  | { type: 'focus'; on: boolean };

type Listener = (e: SceneEvent) => void;
const listeners = new Set<Listener>();
/** State-like events are remembered so an engine that starts late catches up. */
const sticky = new Map<SceneEvent['type'], SceneEvent>();

export function emitScene(e: SceneEvent): void {
  if (e.type === 'question' || e.type === 'progress' || e.type === 'plate' || e.type === 'focus') sticky.set(e.type, e);
  for (const l of listeners) l(e);
}
export function onScene(l: Listener): () => void {
  listeners.add(l);
  for (const e of sticky.values()) l(e);
  return () => listeners.delete(l);
}
