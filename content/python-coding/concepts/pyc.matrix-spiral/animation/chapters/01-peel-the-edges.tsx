'use client';
import { Box, CodeBlock, Label, SceneTitle, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones: cells still in the grid ink · the edge being peeled off accent · cells already in the output info · finished success
 */

const CODE = 'def spiral(m):\n    out = []\n    while m and m[0]:\n        out += m.pop(0)\n        out += [row.pop() for row in m]\n        if m and m[0]:\n            out += m.pop()[::-1]\n            out += [row.pop(0) for row in m[::-1]]\n    return out';
const OUT = [1, 2, 3, 4, 8, 12, 11, 10, 9, 5, 6, 7];
/** How many values are in the output after each step. */
const TAKEN: Record<number, number> = { 0: 0, 1: 4, 2: 6, 3: 9, 4: 10, 5: 12 };
const GX = 75;
const GY = 470;
const D = 70;
const OX = 135;
const OY = 705;
const OD = 60;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const taken = c.pick(TAKEN);
  const before = s === 0 ? 0 : (TAKEN[s - 1] ?? taken);
  const note = c.pick<[string, Tone]>({
    0: ['start at 1 and walk around the edge, then inwards', 'muted'],
    1: ['the top row, left to right', 'accent'],
    2: ['the right side, top to bottom', 'accent'],
    3: ['the bottom row, right to left', 'accent'],
    4: ['the left side, bottom to top', 'accent'],
    5: ['a smaller grid is left: its top row is 6 7', 'accent'],
    6: ['m is empty now, so lines 7 and 8 are skipped', 'success'],
    7: ['every value once, in spiral order', 'success'],
  });

  return (
    <>
      <SceneTitle sub="around the edge, then further inside">Read a matrix in spiral order</SceneTitle>
      <CodeBlock x={40} y={125} w={800} lineH={31} code={CODE} focus highlight={c.pick<number[]>({ 0: [], 1: [3, 4], 2: [5], 3: [6, 7], 4: [8], 5: [3, 4], 6: [6], 7: [9], 8: [] })} />

      <Label x={GX - 35} y={GY - 5} size="sm" mono tone="muted" show={s < 6}>m</Label>
      <Label x={62} y={OY} size="sm" mono tone="muted" show={s >= 1}>out</Label>
      {OUT.map((v) => (
        <Box key={`slot${v}`} x={GX + 30 + ((v - 1) % 4) * D} y={GY + Math.floor((v - 1) / 4) * D} w={60} h={60} dashed tone="faint" fill="none" />
      ))}
      {/* drawn last to first, so a tile on the move passes over the ones still waiting */}
      {[...OUT].reverse().map((v, k) => {
        const i = OUT.length - 1 - k;
        const inOut = i < taken;
        const now = inOut && i >= before;
        const tone: Tone = s >= 7 ? 'success' : now ? 'accent' : inOut ? 'info' : 'ink';
        return (
          <Box
            key={v}
            x={inOut ? OX + i * OD : GX + 30 + ((v - 1) % 4) * D}
            y={inOut ? OY : GY + Math.floor((v - 1) / 4) * D}
            w={inOut ? 52 : 60}
            h={inOut ? 52 : 60}
            label={String(v)}
            labelSize="sm"
            mono
            tone={tone}
            fill={tone === 'ink' ? 'surface' : 'soft'}
            delay={now ? 0.5 + (i - before) * 0.45 : 0}
          />
        );
      })}
      <Label key={`n${s}`} x={450} y={540} anchor="start" size="sm" weight={650} tone={note[1]} wrap={480} show={s < 8} delay={0.3}>{note[0]}</Label>
      <Label x={450} y={540} anchor="start" size="sm" weight={650} tone="success" wrap={480} show={s === 8}>top, right, bottom reversed, left upwards, repeat</Label>
    </>
  );
}

export default defineChapter({
  title: 'Read a matrix in spiral order',
  steps: [
    { caption: 'A **matrix** is a grid of numbers. Read it like a spiral: along the top, down the right, back along the bottom, up the left, and then further inside.' },
    { caption: 'Think of peeling an onion. `m.pop(0)` takes the **top row** out of the grid and adds it to `out`: 1, 2, 3, 4.', duration: 7000 },
    { caption: 'Two rows are left. `row.pop()` takes the **last** item of each: 8 and 12. That is the right side.', duration: 6500 },
    {
      caption: '`m.pop()` takes the bottom row, 9 10 11. `[::-1]` **reverses** it, because we walk from right to left: 11, 10, 9.',
      duration: 8000,
      checkpoint: {
        prompt: 'We are in the bottom right corner. The bottom row still holds 9, 10, 11. In which order are they read?',
        options: ['9, 10, 11', '11, 10, 9'],
        answer: 1,
        explanation: 'The spiral turns left along the bottom, so the row is read from right to left.',
      },
    },
    { caption: 'Then the left side, from bottom to top. Only one row is left, so this is just the **5**.', duration: 6000 },
    { caption: 'One lap is done and a smaller grid remains: 6 and 7. The `while` loop starts again with its top row.', duration: 6500 },
    { caption: 'Now the grid is **empty** in the middle of a lap. The `if` on line 6 checks for that. Without it, `m.pop()` would have nothing to remove and would raise an error.', duration: 9500 },
    { caption: 'The loop ends and `out` holds all twelve numbers in spiral order.', duration: 5000 },
    { caption: 'In the interview: peel the four edges in order and repeat, with a check for an empty grid **halfway**. Mention that this empties the input, so copy it first if it is still needed.' },
  ],
  Scene,
});
