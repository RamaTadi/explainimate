'use client';
import { Box, Cells, Label, Place, Pointer, SceneTitle, Sweep, cellX, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   the data structure (shelf, its frame)  info
 *   the algorithm (recipe card)            warning
 *   the slot being checked now             accent
 *   checked and ruled out                  faint · found  success
 */

const UNSORTED = [42, 7, 19, 88, 3, 56, 25, 71];
const SORTED = [...UNSORTED].sort((a, b) => a - b); // [3, 7, 19, 25, 42, 56, 71, 88]
const TARGET = 71;
const SX = 188;
const SY = 320;

// Binary search on SORTED for 71, computed: each check keeps [lo, hi] and looks at mid.
const HALVING: { lo: number; hi: number; mid: number }[] = [];
{
  let lo = 0;
  let hi = SORTED.length - 1;
  while (lo <= hi) {
    const mid = Math.floor((lo + hi) / 2);
    HALVING.push({ lo, hi, mid });
    if (SORTED[mid] === TARGET) break;
    if ((SORTED[mid] ?? 0) < TARGET) lo = mid + 1;
    else hi = mid - 1;
  }
}
const LINEAR_CHECKS = UNSORTED.indexOf(TARGET) + 1; // 8

const LINEAR_RECIPE = ['1. start at the first slot', '2. if it holds 71, stop', '3. otherwise move one slot right, repeat'];
const HALF_RECIPE = ['1. look at the middle slot', '2. too small? drop the left half; too big? drop the right', '3. repeat on what is left until found'];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const sorted = s >= 2;
  const values = sorted ? SORTED : UNSORTED;
  const recipe = s >= 4 ? HALF_RECIPE : LINEAR_RECIPE;
  const card = s >= 5;

  const sweep = s === 1 ? [0, LINEAR_CHECKS] : s === 4 ? [0, HALVING.length] : [0];

  return (
    <>
      <SceneTitle sub="the shelf holds the data, the recipe works on it">Data structure vs algorithm</SceneTitle>

      <Place show={!card}>
        {/* the shelf */}
        <Box x={500} y={SY} w={700} h={140} tone="info" fill="none" dashed />
        <Label x={160} y={SY - 92} anchor="start" size="sm" weight={650} tone="info">
          {sorted ? 'data structure: a sorted list' : 'data structure: a list'}
        </Label>
        <Box x={500} y={SY + 60} w={660} h={10} radius={5} tone="info" fill="solid" />

        <Sweep values={sweep} duration={s === 1 ? 4.5 : 3} delay={0.5} ease="linear">
          {(v) => {
            const k = Math.floor(v + 0.001);
            const hl: Record<number, Tone> = {};
            const dim: number[] = [];
            let ptr = -1;
            let checks = 0;
            if (s === 1 && k >= 0) {
              checks = Math.min(k, LINEAR_CHECKS);
              for (let i = 0; i < checks; i++) hl[i] = UNSORTED[i] === TARGET ? 'success' : 'faint';
              ptr = Math.min(k, LINEAR_CHECKS - 1);
              if (k < LINEAR_CHECKS) hl[ptr] = 'accent';
            }
            if (s === 4) {
              checks = Math.min(k, HALVING.length);
              const st = HALVING[Math.min(k, HALVING.length - 1)]!;
              for (let i = 0; i < SORTED.length; i++) if (i < st.lo || i > st.hi) dim.push(i);
              for (let j = 0; j < checks; j++) {
                const m = HALVING[j]!.mid;
                hl[m] = SORTED[m] === TARGET ? 'success' : 'faint';
              }
              ptr = st.mid;
              if (k < HALVING.length) hl[ptr] = 'accent';
            }
            return (
              <>
                <Cells values={values} keys={values} x={SX} y={SY} highlight={hl} dim={dim} indices={false} />
                <Pointer x={cellX(SX, Math.max(ptr, 0))} y={SY + 70} dir="up" label={s === 4 ? 'mid' : 'check'} show={ptr >= 0} />
                <Label x={840} y={SY - 92} anchor="end" size="sm" mono tone="accent">{s === 1 || s === 4 ? `find ${TARGET} · checks: ${checks}` : `find ${TARGET}`}</Label>
              </>
            );
          }}
        </Sweep>

        {/* the recipe card */}
        <Place show={s !== 2 && s !== 3}>
          <Box x={500} y={600} w={760} h={190} tone="warning" fill="soft" />
          <Label x={140} y={530} anchor="start" size="sm" weight={650} tone="warning">
            {s >= 4 ? 'algorithm: halving search (binary search)' : 'algorithm: linear search'}
          </Label>
          {recipe.map((r, i) => (
            <Label key={`${s >= 4}-${i}`} x={140} y={578 + i * 44} anchor="start" size="sm" tone="ink" delay={0.15 * i}>
              {r}
            </Label>
          ))}
        </Place>

        <Label x={500} y={560} size="sm" tone="info" wrap={720} show={s === 2} delay={0.8}>
          Same items, new arrangement. The structure now promises: smallest on the left, largest on the right.
        </Label>
        <Label x={500} y={640} size="sm" tone="muted" show={s === 3}>
          linear search would still need 7 checks here
        </Label>
      </Place>

      {/* summary card */}
      <Place show={card}>
        <Box x={290} y={330} w={400} h={250} tone="info" fill="soft" />
        <Label x={290} y={250} size="sm" weight={650} tone="info">data structure</Label>
        <Label x={290} y={340} size="sm" tone="ink" wrap={340}>how data is organised in memory, plus the operations it supports</Label>
        <Label x={290} y={420} size="xs" tone="muted">e.g. list, sorted list, hash map</Label>
        <Box x={710} y={330} w={400} h={250} tone="warning" fill="soft" />
        <Label x={710} y={250} size="sm" weight={650} tone="warning">algorithm</Label>
        <Label x={710} y={340} size="sm" tone="ink" wrap={340}>a finite list of clear steps from input to output</Label>
        <Label x={710} y={420} size="xs" tone="muted">e.g. linear search, binary search</Label>
        <Box x={500} y={580} w={820} h={90} label="sorted shelf → halving works: 3 checks instead of 8" labelSize="sm" tone="success" fill="soft" glow glowTone="success" delay={0.6} />
        <Label x={500} y={675} size="sm" tone="muted" delay={1}>on an unsorted shelf, dropping half could drop the answer</Label>
      </Place>
    </>
  );
}

export default defineChapter({
  title: 'The shelf and the recipe',
  steps: [
    { caption: 'A **data structure** is a way to organise data in memory, plus the operations it supports. This shelf is a **list**: eight numbers in a row, where you can read any slot, add one or remove one.', duration: 9500 },
    { caption: 'An **algorithm** is a recipe: a finite list of clear steps from an input to an output. Task: find 71. **Linear search** checks slot after slot from the left. 71 is last, so it takes **8 checks**.', duration: 10500 },
    { caption: 'Now change the **data structure**, not the items: put the same numbers on a **sorted** shelf. The structure now makes a promise, smallest on the left, largest on the right.', duration: 9000 },
    { caption: 'With that promise, a smarter recipe becomes possible: look at the middle, and throw away the half that cannot hold 71.', duration: 7000 },
    {
      caption: 'Middle is 25: too small, drop the left half. Next middle is 56: too small, drop again. Next is 71: **found in 3 checks**. This halving recipe is **binary search**.',
      duration: 11000,
      checkpoint: {
        prompt: 'On the sorted shelf, how many checks does "look in the middle, drop the half that cannot hold it" need to find 71?',
        options: ['8', '3', '1'],
        answer: 1,
        explanation: '25 is too small (drop left half), 56 is too small (drop again), then 71. Each check halves what is left.',
      },
    },
    { caption: 'So the data structure is the noun (how data sits), the algorithm is the verb (what you do with it). They are chosen together: the sorted promise is what lets binary search work. On an unsorted shelf, dropping half could drop the answer.', duration: 12000 },
    { caption: 'Interview answer: a data structure is how data is organised in memory plus its operations, like an array or a hash map. An algorithm is a finite step-by-step procedure from input to output, like a search or a sort. A sorted array lets binary search run in O(log n).', duration: 11500 },
  ],
  Scene,
});
