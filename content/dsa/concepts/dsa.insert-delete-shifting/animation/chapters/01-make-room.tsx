'use client';
import { Box, Label, Place, SceneTitle, Sweep, Table, cellX, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   items at rest                 info
 *   the item shifting right now   accent
 *   a new item dropping in        success
 *   an item being removed         danger
 *   empty slots                   faint, dashed
 */

const VAL: Record<string, number> = { a: 3, b: 8, c: 5, d: 1, e: 6, f: 9, g: 4 };
const SLOTS = 8;
const X0 = 70;
const Y = 360;
const CELL = 100;
const GAP = 10;
const sx = (i: number) => cellX(X0, i, CELL, GAP);

interface Op {
  before: string[];
  moves: [string, number, number][]; // id, from slot, to slot, in order
  drop?: { id: string; slot: number };
  remove?: { id: string; slot: number };
  code: string;
}

// Each operation, step by step (verified against Python: append, insert(0, x), del a[1], pop()).
const OPS: Record<number, Op> = {
  0: { before: ['a', 'b', 'c', 'd', 'e'], moves: [], code: 'a = [3, 8, 5, 1, 6]' },
  1: { before: ['a', 'b', 'c', 'd', 'e'], moves: [], drop: { id: 'f', slot: 5 }, code: 'a.append(9)' },
  2: {
    before: ['a', 'b', 'c', 'd', 'e', 'f'],
    moves: [['f', 5, 6], ['e', 4, 5], ['d', 3, 4], ['c', 2, 3], ['b', 1, 2], ['a', 0, 1]],
    drop: { id: 'g', slot: 0 },
    code: 'a.insert(0, 4)',
  },
  3: {
    before: ['g', 'a', 'b', 'c', 'd', 'e', 'f'],
    moves: [['b', 2, 1], ['c', 3, 2], ['d', 4, 3], ['e', 5, 4], ['f', 6, 5]],
    remove: { id: 'a', slot: 1 },
    code: 'del a[1]',
  },
  4: { before: ['g', 'b', 'c', 'd', 'e', 'f'], moves: [], remove: { id: 'f', slot: 5 }, code: 'a.pop()' },
};

const clamp01 = (t: number) => Math.max(0, Math.min(1, t));

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const opStep = Math.min(s, 4);
  const op = OPS[opStep]!;
  const total = (op.remove ? 1 : 0) + op.moves.length + (op.drop ? 1 : 0);
  const sweeping = s >= 1 && s <= 4;
  const table = s >= 5;

  return (
    <>
      <SceneTitle sub="no gaps allowed: later items must slide">Insert and delete: shifting</SceneTitle>

      <Place show={!table}>
        {Array.from({ length: SLOTS }, (_, i) => (
          <Box key={i} x={sx(i)} y={Y} w={CELL} h={CELL} tone="faint" fill="none" dashed radius={10} />
        ))}
        {Array.from({ length: SLOTS }, (_, i) => (
          <Label key={i} x={sx(i)} y={Y + 76} size="xs" mono tone="faint">
            {String(i)}
          </Label>
        ))}
        <Label x={500} y={210} size="md" mono tone="ink" key={op.code}>
          {op.code}
        </Label>

        <Sweep key={opStep} values={sweeping ? [0, total] : [total]} duration={Math.max(1.2, total * 0.6)} delay={0.6} ease="linear">
          {(v) => {
            const r = op.remove ? 1 : 0;
            let done = 0;
            const items: { id: string; x: number; y: number; opacity: number; tone: Tone }[] = op.before.map((id, slot) => {
              let x = sx(slot);
              let y = Y;
              let opacity = 1;
              let tone: Tone = 'info';
              const mi = op.moves.findIndex((m) => m[0] === id);
              if (mi >= 0) {
                const m = op.moves[mi]!;
                const t = clamp01(v - r - mi);
                if (t >= 1) done++;
                x = sx(m[1]) + (sx(m[2]) - sx(m[1])) * t;
                if (t > 0 && t < 1) tone = 'accent';
              }
              if (op.remove?.id === id) {
                const t = clamp01(v);
                y = Y - 120 * t;
                opacity = 1 - t;
                tone = 'danger';
              }
              return { id, x, y, opacity, tone: tone as Tone };
            });
            if (op.drop) {
              const t = clamp01(v - r - op.moves.length);
              items.push({ id: op.drop.id, x: sx(op.drop.slot), y: Y - 130 * (1 - t), opacity: t, tone: 'success' });
            }
            return (
              <>
                {items.map((it) => (
                  <Box key={it.id} x={it.x} y={it.y} w={CELL - 8} h={CELL - 8} radius={10} label={String(VAL[it.id])} mono labelSize="md" tone={it.tone} fill="soft" opacity={it.opacity} show={it.opacity > 0.01} from="none" />
                ))}
                <Label x={500} y={560} size="lg" mono tone={done > 0 ? 'accent' : 'success'} show={s >= 1}>{`moves: ${done}`}</Label>
              </>
            );
          }}
        </Sweep>

        <Label x={500} y={640} size="sm" tone="success" weight={620} show={s === 1 || s === 4} delay={1.6}>
          end of the array: nothing after it, so nothing moves: O(1)
        </Label>
        <Label x={500} y={640} size="sm" tone="accent" weight={620} show={s === 2} delay={4.8}>
          front: all n items move: O(n)
        </Label>
        <Label x={500} y={640} size="sm" tone="accent" weight={620} show={s === 3} delay={4.2}>
          the n − i items after the hole slide left: O(n)
        </Label>
      </Place>

      {/* summary */}
      <Place show={table}>
        <Table
          x={110}
          y={200}
          colW={[390, 170, 220]}
          rowH={64}
          columns={['operation', 'items moved', 'cost']}
          rows={[
            ['append(x) / pop()', '0', 'O(1)'],
            ['insert / delete at i', 'n − i', 'O(n)'],
            ['insert(0, x) / pop(0)', 'n', 'O(n), worst'],
            ['read a[i]', '0', 'O(1)'],
          ]}
          highlightRows={{ 0: 'success', 1: 'accent', 2: 'danger', 3: 'success' }}
        />
        <Label x={500} y={580} size="sm" tone="muted" wrap={780} delay={0.6}>
          adding and removing at the front a lot? use a structure built for it, like collections.deque
        </Label>
      </Place>
    </>
  );
}

export default defineChapter({
  title: 'Make room, close the gap',
  steps: [
    { caption: 'An array keeps its items **side by side with no gaps**. This one holds 5 items and has spare empty slots at the end.', duration: 7000 },
    { caption: '`append(9)` puts 9 into the first empty slot at the end. Nothing else has to move: **0 moves, O(1)**.', duration: 7500 },
    { caption: '`insert(0, 4)` must open a gap at the front. Every item slides one slot right, **starting from the back** so nothing gets overwritten: 6 moves, then 4 drops in. Inserting at the front moves all n items: **O(n)**.', duration: 13000 },
    {
      caption: 'Deleting index 1 removes 3 and leaves a hole. The block must stay unbroken, so the 5 items after it each slide one slot left: **5 moves**, O(n).',
      duration: 11000,
      checkpoint: {
        prompt: 'Now delete the item at index 1 (the 3). How many items have to move?',
        options: ['1', '5', '7'],
        answer: 1,
        explanation: 'Every item after the hole slides left one slot to close it: the 5 items at indices 2 to 6.',
      },
    },
    { caption: '`pop()` removes the **last** item. There is nothing after it to shift: **0 moves, O(1)**. The end of an array is cheap; the front is expensive.', duration: 8500 },
    { caption: 'In general, inserting or deleting at index i moves the **n − i** items after it. Reading `a[i]` is still O(1); only changing the layout costs moves. Python lists follow exactly this table.', duration: 10000 },
    { caption: 'Interview answer: an array has no gaps, so inserting or deleting at index i shifts the n − i items after it, O(n) at the front or middle. At the end nothing shifts, so append and pop are O(1); insert(0, x) and pop(0) are O(n).', duration: 11000 },
  ],
  Scene,
});
