'use client';
import { Box, CodeBlock, Label, SceneTitle, Travel, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones: the part that moves to the front accent · the part that moves back info · result success · wrong result danger
 */

const CODE = 'def rotate_right(items, k):\n    if not items:\n        return []\n    k = k % len(items)\n    cut = len(items) - k\n    return items[cut:] + items[:cut]';
const ITEMS = [10, 20, 30, 40, 50, 60];
const slotX = (i: number) => 110 + i * 112;
const Y = 580;
const UP = 480;
const W = 96;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const parts = c.during(4, 6);
  const trap = s === 7;
  const rotated = s === 5 || s === 6 || s >= 8;
  const slotOf = (i: number) => (s === 1 ? (i + 1) % 6 : rotated ? (i + 2) % 6 : i);
  const yOf = (i: number) => (i >= 4 && (s === 4 || s === 5) ? UP : Y);
  const toneOf = (i: number): Tone => (trap ? 'danger' : s === 6 || s >= 8 ? 'success' : parts ? (i >= 4 ? 'accent' : 'info') : s === 1 && i === 5 ? 'accent' : 'ink');

  return (
    <>
      <SceneTitle sub="what falls off the end comes back at the front">Rotate a list to the right</SceneTitle>
      <CodeBlock x={40} y={125} w={588} lineH={40} code={CODE} focus highlight={c.pick<number[]>({ 0: [], 3: [4], 4: [5], 5: [6], 7: [], 8: [] })} />

      {ITEMS.map((v, i) => {
        const wrap = s === 1 && i === 5;
        return (
          <g key={v}>
            <Box x={slotX(slotOf(i))} y={yOf(i)} w={W} h={70} label={String(v)} mono tone={toneOf(i)} fill={toneOf(i) === 'ink' ? 'surface' : 'soft'} show={!wrap} delay={s === 5 ? 0.4 + (i >= 4 ? 0 : 0.5) : s === 1 ? 1.2 : 0} />
            <Box key={`w${i}`} x={slotX(0)} y={Y} w={W} h={70} label={String(v)} mono tone="accent" fill="soft" show={wrap} delay={2} />
          </g>
        );
      })}
      {s === 1 && <Travel path={[[slotX(5), Y], [slotX(5), UP], [slotX(0), UP], [slotX(0), Y]]} label="60" size="md" tone="accent" delay={0.2} duration={1.9} absorb />}
      {ITEMS.map((_, i) => <Label key={i} x={slotX(i)} y={Y + 58} size="xs" mono tone="faint">{String(i)}</Label>)}
      <Label x={slotX(0) - 48} y={Y + 95} anchor="start" size="sm" tone="muted" show={s === 0}>position of each item</Label>

      {/* variables */}
      <Label x={650} y={150} anchor="start" size="sm" mono tone="muted" show={s <= 4}>len(items) = 6</Label>
      <Label x={650} y={200} anchor="start" size="sm" mono tone="muted" show={s <= 3}>k = 8</Label>
      <Label x={650} y={250} anchor="start" size="sm" mono weight={650} tone="accent" show={s === 3} delay={0.6}>8 % 6 = 2</Label>
      <Label x={650} y={200} anchor="start" size="sm" mono tone="accent" show={s === 4}>k = 2</Label>
      <Label x={650} y={250} anchor="start" size="sm" mono weight={650} tone="accent" show={s === 4} delay={0.5}>cut = 6 - 2 = 4</Label>
      <Label x={650} y={310} anchor="start" size="sm" tone="muted" wrap={300} show={s === 2} delay={0.5}>6 steps: every item is back home</Label>
      <Label x={650} y={320} anchor="start" size="sm" tone="muted" wrap={300} show={s === 3} delay={1.1}>one full turn of 6, then 2 more steps</Label>

      <Label x={slotX(0) - 48} y={Y + 95} anchor="start" size="sm" mono tone="info" show={s === 4} delay={0.8}>items[:4]</Label>
      <Label x={slotX(4) - 48} y={UP - 58} anchor="start" size="sm" mono tone="accent" show={s === 4} delay={0.8}>items[4:]</Label>
      <Label x={slotX(0) - 48} y={UP - 58} anchor="start" size="sm" mono tone="accent" show={s === 5} delay={1.2}>items[4:]</Label>
      <Label x={slotX(2) - 48} y={Y + 95} anchor="start" size="sm" mono tone="info" show={s === 5} delay={1.6}>+ items[:4]</Label>
      <Label x={slotX(0) - 48} y={Y + 95} anchor="start" size="sm" mono tone="success" show={s === 6 || s >= 8} delay={0.5}>items[4:] + items[:4]</Label>

      <Label x={650} y={150} anchor="start" size="sm" mono tone="danger" show={trap}>k = 8, no % step</Label>
      <Label x={slotX(0) - 48} y={UP - 50} anchor="start" size="sm" mono tone="danger" show={trap} delay={0.3}>items[-8:] + items[:-8]</Label>
      <Label x={slotX(0) - 48} y={UP} anchor="start" size="sm" mono tone="muted" show={trap} delay={0.8}>whole list + empty list</Label>
      <Label x={slotX(0) - 48} y={Y + 95} anchor="start" size="sm" tone="danger" show={trap} delay={1.3}>nothing moved, and there is no error</Label>
      <Label x={650} y={180} anchor="start" size="sm" tone="success" wrap={300} show={s >= 8} delay={0.4}>every item is copied once: O(n)</Label>
    </>
  );
}

export default defineChapter({
  title: 'Rotate a list to the right by k places',
  steps: [
    { caption: 'Rotate this list to the right by **8** places. The list has only 6 items, so k is larger than the list.', duration: 7000 },
    { caption: 'One step to the right: every item moves one place, and the last one, 60, comes back at the **front**.', duration: 7500 },
    {
      caption: 'After 6 single steps every item is back where it started. A **full turn** changes nothing.',
      duration: 7000,
      checkpoint: {
        prompt: 'The list has 6 items. What does it look like after 6 single steps?',
        options: ['Reversed', 'Exactly as at the start', 'Rotated by one'],
        answer: 1,
        explanation: 'Each item moves 6 places in a circle of 6, so it lands on its own place again.',
      },
    },
    { caption: 'So full turns can be skipped. `%` gives the remainder: 8 % 6 is **2**. Rotating by 8 is the same as rotating by 2.', duration: 8000 },
    { caption: 'The last 2 items must go to the front. Cut the list 2 items before the end, at position 6 − 2 = **4**.', duration: 7500 },
    { caption: 'Swap the two parts. A **slice** copies a part of a list: `items[4:]` is position 4 to the end, `items[:4]` is everything before it.', duration: 8500 },
    { caption: 'Joined together, this is the answer: **[50, 60, 10, 20, 30, 40]**.', duration: 5500 },
    { caption: 'A trap: `items[-k:] + items[:-k]` without the `%` step. For k = 8 the first slice is already the **whole list** and the second is empty, so nothing moves.', duration: 9500 },
    { caption: 'In the interview: `k % n` removes the full turns, then **cut and swap**. O(n) time and O(n) extra space for n items. Handle the empty list first.' },
  ],
  Scene,
});
