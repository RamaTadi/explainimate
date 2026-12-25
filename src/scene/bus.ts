/**
 * The only channel between React and the 3D background. Pages emit plain events;
 * the engine (loaded lazily, possibly never) listens. Emitting is always safe.
 */
export type SceneEvent =
  /** Quiz: an option was tapped. Must never say whether it is right. x/y are viewport pixels. */
  | { type: 'tap'; x: number; y: number }
  /** Quiz: the answer was revealed (after the confidence step). */
  | { type: 'reveal'; correct: boolean; x: number; y: number }
  /** Today: share of this session that is done, 0..1. Drives the height of the sun. */
  | { type: 'progress'; value: number }
  /** Share of this page's concepts the learner has met, 0..1. Lights part of the scene. */
  | { type: 'learned'; value: number }
  /** Leaderboard: the board or the period changed, the beacons flare once. */
  | { type: 'sweep' }
  /** The learner is reading or answering: ambient motion eases to a stop. */
  | { type: 'focus'; on: boolean };

type Listener = (e: SceneEvent) => void;
const listeners = new Set<Listener>();
/** State-like events are remembered so an engine that starts late catches up. */
const sticky = new Map<SceneEvent['type'], SceneEvent>();

export function emitScene(e: SceneEvent): void {
  if (e.type === 'progress' || e.type === 'learned' || e.type === 'focus' || e.type === 'sweep') sticky.set(e.type, e);
  for (const l of listeners) l(e);
}
export function onScene(l: Listener): () => void {
  listeners.add(l);
  for (const e of sticky.values()) l(e);
  return () => listeners.delete(l);
}
