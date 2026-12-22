'use client';
import { Box, Label, Meter, SceneTitle, Swimlane, Travel, defineChapter, useLessonClock, type Point } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   router ink · shards info · requests in flight warning · the hot key and overload danger
 *   the fix (salted keys, even load) success
 * Which shard a key hashes to is illustrative.
 */

const BAND_Y = 130;
const BAND_H = 86;
const OUT: Point = [500, BAND_Y + BAND_H];
const LANE_Y = 270;
const LANE_H = 350;
const ENTRY_Y = LANE_Y + 70;

function lanes(n: number) {
  const gap = 16;
  const w = (920 - gap * (n - 1)) / n;
  return Array.from({ length: n }, (_, i) => ({ x: 40 + i * (w + gap), w, cx: 40 + i * (w + gap) + w / 2 }));
}
const route = (cx: number): Point[] => [OUT, [cx, OUT[1] + 24], [cx, ENTRY_Y]];
const back = (cx: number): Point[] => [[cx, ENTRY_Y], [cx, OUT[1] + 24], OUT];

/** Load per shard (0..1) for each step. */
const LOAD: Record<number, number[]> = {
  0: [0.3, 0.32, 0.28, 0.3],
  1: [0.25, 0.25, 1, 0.25],
  2: [0.18, 0.18, 1, 0.18, 0.18, 0.18],
  3: [0.55, 0.55, 0.58, 0.55],
  4: [0.55, 0.55, 0.58, 0.55],
};
const HOT = 2; // the shard "celeb" hashes to (illustrative)

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const n = s === 2 ? 6 : 4;
  const L = lanes(n);
  const load = LOAD[s];

  return (
    <>
      <SceneTitle sub="one key gets far more traffic than all the others">Hot shards</SceneTitle>

      <Swimlane x={40} y={BAND_Y} w={920} h={BAND_H} title="router" sub={s >= 3 && s <= 4 ? 'celeb → celeb#0 … celeb#3, spread by hash' : 'shard = hash(key)'} tone="ink" active={s <= 4} />

      {s <= 4 &&
        L.map((l, i) => {
          const hot = (s === 1 || s === 2) && i === HOT;
          return (
            <g key={`${n}-${i}`}>
              <Swimlane x={l.x} y={LANE_Y} w={l.w} h={LANE_H} title={`shard ${i + 1}`} tone={hot ? 'danger' : 'info'} active={hot || s === 3} focusDelay={1.5} delay={s === 2 && i >= 4 ? 0.3 : 0} />
              {s >= 3 && <Box key={`salt-${i}`} x={l.cx} y={LANE_Y + 150} w={Math.min(170, l.w - 20)} h={44} label={`celeb#${i}`} labelSize="sm" mono tone="success" fill="soft" delay={s === 3 ? 1.6 + i * 0.15 : 0} />}
              {hot && <Box key={`celeb-${s}`} x={l.cx} y={LANE_Y + 150} w={Math.min(150, l.w - 16)} h={44} label="celeb" labelSize="sm" mono tone="danger" fill="soft" glow glowTone="danger" delay={1.2} />}
              <Meter key={`m-${s}-${i}`} x={l.x + 14} y={LANE_Y + LANE_H - 40} w={l.w - 28} value={load ? load[i]! : 0} tone={hot ? 'danger' : s >= 3 ? 'success' : 'info'} label={hot && n === 6 ? undefined : 'load'} valueLabel={hot ? 'over!' : ''} duration={hot ? 2.5 : 1.2} delay={0.6} />
            </g>
          );
        })}

      {/* step 0: many ordinary users, spread evenly */}
      {s === 0 && ['u17', 'u4', 'u92', 'u35', 'u8', 'u61', 'u23', 'u50'].map((k, i) => <Travel key={k} path={route(L[i % 4]!.cx)} delay={0.3 + i * 0.35} duration={1.1} label={k} absorb />)}

      {/* step 1-2: every like for the celebrity's post goes to one shard */}
      {(s === 1 || s === 2) && Array.from({ length: 7 }, (_, i) => <Travel key={`c${s}-${i}`} path={route(L[HOT]!.cx)} delay={0.3 + i * 0.4} duration={1} label="like celeb" tone="danger" absorb />)}
      <Label x={500} y={668} size="sm" tone="danger" weight={650} wrap={900} show={s === 2} delay={2}>
        more shards, same hot key, same single shard
      </Label>

      {/* step 3: salting spreads the hot key */}
      {s === 3 && [0, 1, 2, 3, 0, 1, 2, 3].map((k, i) => <Travel key={`s-${i}`} path={route(L[k]!.cx)} delay={0.3 + i * 0.35} duration={1} label={`celeb#${k}`} tone="success" absorb />)}

      {/* step 4: reading means gathering every part */}
      {s === 4 && L.map((l, i) => <Travel key={`r-${i}`} path={route(l.cx)} delay={0.3} duration={1} label="count?" absorb />)}
      {s === 4 && L.map((l, i) => <Travel key={`a-${i}`} path={back(l.cx)} delay={1.6 + i * 0.25} duration={1} label={['2.1M', '2.0M', '2.2M', '1.9M'][i]} tone="success" absorb />)}
      <Box x={780} y={BAND_Y + 44} w={300} h={46} label="likes = sum of 4 parts" labelSize="sm" tone="success" fill="soft" show={s === 4} delay={3.2} from="scale" />
      <Label x={500} y={668} size="sm" tone="muted" wrap={900} show={s === 4} delay={0.4}>
        illustrative counts; reads now touch 4 shards
      </Label>

      {/* step 5-6: the toolbox */}
      {[
        { t: 'salt only the hot keys', d: 'split them into a few sub-keys' },
        { t: 'cache hot reads', d: 'serve the post from a cache, not the shard' },
        { t: 'give a giant key its own shard', d: 'or split the hot shard' },
      ].map((o, i) => (
        <Box key={o.t} x={500} y={300 + i * 110} w={760} h={84} label={o.t} sub={o.d} labelSize="sm" tone={i === 0 ? 'success' : 'ink'} fill="soft" show={s >= 5} delay={0.3 + i * 0.4} />
      ))}
      <Label x={500} y={660} size="sm" tone="muted" wrap={900} show={s === 6}>
        first, measure: find which keys are hot before changing the design
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'The celebrity key',
  steps: [
    {
      caption: 'A social app shards its posts by a hashed key: the router turns each key into a number and that picks the shard. With millions of ordinary users, requests spread evenly and every shard is about equally busy.',
      duration: 11000,
    },
    {
      caption: 'A celebrity posts. Millions of likes all target the **same key**, `celeb`, so they all go to the same shard. That shard is overloaded while the others idle: a **hot shard**. The uneven traffic is called **skew**.',
      duration: 12000,
    },
    {
      caption: 'Add two more shards. Nothing changes for the hot key: one key always maps to exactly one shard, so all its traffic still hits a single server.',
      checkpoint: {
        prompt: 'One shard is overloaded by likes on a single celebrity key. Will adding more shards fix it?',
        options: ['Yes, the load spreads over more shards', 'No, that one key still lives on one shard'],
        answer: 1,
        explanation: 'Sharding spreads different keys. Every request for the same key goes to the same shard, however many shards exist.',
      },
      duration: 10000,
    },
    {
      caption: 'The fix is **salting**: add a small suffix to the hot key, such as `celeb#0` to `celeb#3`, picked at random on each write. Those four sub-keys hash to different shards, so the writes spread out.',
      duration: 12000,
    },
    {
      caption: 'The cost: to read the like count, the router must ask all four sub-keys and add the parts. Reads get more expensive, so salt only the keys you know are hot.',
      duration: 10500,
    },
    {
      caption: 'Other tools: put a **cache** in front for hot reads, so the shard is not asked at all; or give a giant key its own shard, or split the hot shard. All of them start with measuring which keys are hot.',
      duration: 11500,
    },
    {
      caption: 'Interview answer: a hot shard comes from skew, one key with far more traffic than the rest. More shards do not help because a key lives on one shard. Salt the hot key into sub-keys and combine on read, and cache hot reads.',
      duration: 12500,
    },
  ],
  Scene,
});
