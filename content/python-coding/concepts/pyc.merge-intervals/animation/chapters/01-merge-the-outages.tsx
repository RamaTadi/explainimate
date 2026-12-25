'use client';
import { Box, CodeBlock, Label, SceneTitle, Travel, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones: the outage being read accent · merged downtime success · the row above in the trap info · the mistake danger
 */

const CODE = 'def merge(outages):\n    merged = []\n    for start, end in sorted(outages):\n        if merged and start <= merged[-1][1]:\n            merged[-1][1] = max(merged[-1][1], end)\n        else:\n            merged.append([start, end])\n    return merged';
type Iv = [number, number];
const U = 62;
const hx = (h: number) => 115 + h * U;
const INPUT: Iv[] = [[9, 11], [2, 7], [10, 13], [3, 4], [5, 6]];
const SORTED: Iv[] = [[2, 7], [3, 4], [5, 6], [9, 11], [10, 13]];
const ry = (r: number) => 458 + r * 39;
const MY = 682;
const mid = ([a, b]: Iv) => (hx(a) + hx(b)) / 2;
const len = ([a, b]: Iv) => (b - a) * U;
const name = ([a, b]: Iv) => `${a}-${b}`;
const rank = (iv: Iv) => SORTED.findIndex((x) => name(x) === name(iv));
const MSG: Record<number, [string, Tone]> = {
  2: ['nothing merged yet: add 2-7', 'success'],
  3: ['3 <= 7, end = max(7, 4) = 7', 'accent'],
  4: ['5 <= 7, end = max(7, 6) = 7', 'accent'],
  5: ['9 <= 7 is False: add 9-11', 'success'],
  6: ['10 <= 11, end = max(11, 13) = 13', 'accent'],
};

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const i = s - 2;
  const reading = c.during(2, 6);
  const trap = s === 8;
  const done = s === 7 || s >= 9;
  const cur = SORTED[i] ?? ([0, 0] as Iv);
  const second: Iv = s >= 6 ? [9, 13] : [9, 11];
  const tone = (iv: Iv): Tone => {
    const r = rank(iv);
    if (reading) return r === i ? 'accent' : r < i ? 'faint' : 'ink';
    if (trap) return r === 1 ? 'info' : r === 2 ? 'danger' : 'faint';
    return done ? 'faint' : 'ink';
  };

  return (
    <>
      <SceneTitle sub="server outages as (start hour, end hour), in any order">Merge overlapping intervals</SceneTitle>
      <CodeBlock x={40} y={125} w={812} lineH={33} code={CODE} focus highlight={c.pick<number[]>({ 0: [], 1: [3], 2: [4, 6, 7], 3: [4, 5], 5: [4, 6, 7], 6: [4, 5], 7: [8], 8: [4], 9: [] })} highlightTone={trap ? 'danger' : 'accent'} />

      {INPUT.map((iv, k) => {
        const t = tone(iv);
        const soft = t === 'accent' || t === 'info' || t === 'danger';
        return <Box key={name(iv)} x={mid(iv)} y={ry(s >= 1 ? rank(iv) : k)} w={len(iv)} h={33} radius={8} mono labelSize="sm" label={name(iv)} tone={t} fill={soft ? 'soft' : 'surface'} />;
      })}

      <Label x={40} y={MY} anchor="start" size="sm" mono tone="muted" show={s >= 2}>merged</Label>
      <Box x={mid([2, 7])} y={MY} w={len([2, 7])} h={40} radius={8} mono labelSize="sm" label="2-7" tone="success" fill="soft" show={s >= 2} delay={s === 2 ? 1.4 : 0} />
      <Box x={mid(second)} y={MY} w={len(second)} h={40} radius={8} mono labelSize="sm" label={name(second)} tone="success" fill="soft" show={s >= 5} delay={s === 5 || s === 6 ? 1.4 : 0} />
      {reading && <Travel key={`t${s}`} path={[[mid(cur), ry(i)], [mid(cur), MY]]} w={len(cur)} h={33} label={name(cur)} tone="accent" delay={0.5} duration={0.9} absorb />}

      {[0, 2, 4, 6, 8, 10, 12].map((h) => <Label key={h} x={hx(h)} y={728} size="xs" mono tone="faint">{String(h)}</Label>)}
      <Label x={965} y={728} anchor="end" size="xs" tone="faint">hour</Label>

      <Label key={`m${s}`} x={hx(7) + 20} y={ry(0)} anchor="start" size="sm" weight={600} tone={MSG[s]?.[1] ?? 'ink'} show={reading} delay={0.9}>{MSG[s]?.[0] ?? ''}</Label>
      <Label x={hx(6) + 25} y={ry(1)} anchor="start" size="sm" tone="danger" show={trap} delay={0.6}>row above ends at 4: 5 looks like a gap</Label>
      <Label x={hx(6) + 25} y={ry(2)} anchor="start" size="sm" tone="success" show={trap} delay={1.4}>merged ends at 7: still down at 5</Label>
      <Label x={hx(7) + 20} y={ry(0)} anchor="start" size="sm" mono tone="success" weight={650} show={done}>[[2, 7], [9, 13]]</Label>
    </>
  );
}

export default defineChapter({
  title: 'Merge overlapping time intervals',
  steps: [
    { caption: 'Five outages from a server log, in no particular order. Some **overlap**: they share time. When was the server really down?' },
    { caption: 'Sort them by start hour. From now on, no later outage can start before the one we are reading.', duration: 7500 },
    { caption: '2 to 7 comes first. Nothing is merged yet, so it opens the first stretch of downtime.', duration: 7000 },
    { caption: 'The next one starts at 3, before the merged stretch ends at 7. They overlap. The new end is `max(7, 4)`, so it **stays 7**. Without `max` it would shrink to 4.', duration: 10500 },
    {
      caption: '5 to 6 also starts before 7, so it lies inside the same stretch. Nothing changes.',
      duration: 7000,
      checkpoint: {
        prompt: 'merged holds [2, 7]. The next outage is 5 to 6. What happens to merged?',
        options: ['It gets a second entry, [5, 6]', 'The end shrinks to 6', 'It stays [2, 7]'],
        answer: 2,
        explanation: '5 <= 7, so they overlap, and max(7, 6) is 7.',
      },
    },
    { caption: '9 is after 7. That is a **gap**: the server was up in between. So start a new stretch.', duration: 7000 },
    { caption: '10 to 13 starts before 11 and ends later. The last stretch **grows** to 13.', duration: 7000 },
    { caption: 'Five outages became **two** stretches: 2 to 7 and 9 to 13.', duration: 5500 },
    { caption: 'The trap: comparing with the **row above** instead of the last merged stretch. 5 is after 4, so 5 to 6 would look separate, although the first outage runs until 7.', duration: 11000 },
    { caption: 'In the interview: **sort by start, then stretch the last one or start a new one**. Sorting costs O(n log n) and the pass after it O(n). Ask whether touching ends count as overlapping.' },
  ],
  Scene,
});
