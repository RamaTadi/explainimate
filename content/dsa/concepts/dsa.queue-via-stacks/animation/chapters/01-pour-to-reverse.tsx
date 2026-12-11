'use client';
import { Arrow, Box, Label, SceneTitle, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   items in the inbox info · items in the outbox warning
 *   an item leaving the queue success · the pour (moving between stacks) accent
 */

type State = { inn: number[]; out: number[]; done: number[]; pour?: number[] };
// inn/out are bottom -> top. `pour` lists items in the order they were moved (for staggering).
const STATE: Record<number, State> = {
  0: { inn: [], out: [], done: [] },
  1: { inn: [1, 2, 3], out: [], done: [] },
  2: { inn: [], out: [3, 2, 1], done: [], pour: [3, 2, 1] },
  3: { inn: [], out: [3, 2], done: [1] },
  4: { inn: [4], out: [3, 2], done: [1] },
  5: { inn: [4], out: [3], done: [1, 2] },
  6: { inn: [4], out: [], done: [1, 2, 3] },
  7: { inn: [], out: [], done: [1, 2, 3, 4], pour: [4] },
};

const IN_X = 330;
const OUT_X = 670;
const BASE = 610;
const ROW = 62;
const DONE_X = (k: number) => 560 + k * 74;
const DONE_Y = 220;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const st = c.pick(STATE);
  const pouring = s === 2 || s === 7;

  const where = (v: number): { x: number; y: number; tone: Tone; delay: number } | null => {
    const pi = st.pour ? st.pour.indexOf(v) : -1;
    const delay = pouring && pi >= 0 ? 0.3 + pi * 0.45 : 0;
    let k = st.inn.indexOf(v);
    if (k >= 0) return { x: IN_X, y: BASE - k * ROW, tone: 'info', delay: s === 1 ? (v - 1) * 0.35 : 0 };
    k = st.out.indexOf(v);
    if (k >= 0) return { x: OUT_X, y: BASE - k * ROW, tone: 'warning', delay };
    k = st.done.indexOf(v);
    if (k >= 0) return { x: DONE_X(k), y: DONE_Y, tone: 'success', delay: s === 7 ? 1.2 : 0.2 };
    return null;
  };

  return (
    <>
      <SceneTitle sub="two last-in-first-out stacks make one first-in-first-out queue">A queue from two stacks</SceneTitle>

      <Label x={250} y={DONE_Y} anchor="start" size="sm" tone="muted">dequeued, in order:</Label>
      {[0, 1, 2, 3].map((k) => (
        <Box key={`slot${k}`} x={DONE_X(k)} y={DONE_Y} w={60} h={52} tone="faint" fill="none" dashed radius={10} />
      ))}

      {/* the two stacks */}
      <Label x={IN_X} y={BASE - 4 * ROW - 52} size="sm" tone="info">inbox stack</Label>
      <Label x={IN_X} y={BASE - 4 * ROW - 22} size="xs" tone="faint">enqueue pushes here</Label>
      <Box x={IN_X} y={BASE - 1.5 * ROW} w={150} h={4 * ROW + 20} tone="info" fill="none" dashed radius={14} />
      <Label x={OUT_X} y={BASE - 4 * ROW - 52} size="sm" tone="warning">outbox stack</Label>
      <Label x={OUT_X} y={BASE - 4 * ROW - 22} size="xs" tone="faint">dequeue pops here</Label>
      <Box x={OUT_X} y={BASE - 1.5 * ROW} w={150} h={4 * ROW + 20} tone="warning" fill="none" dashed radius={14} />

      <Arrow from={[IN_X + 85, BASE - 60]} to={[OUT_X - 85, BASE - 60]} bend={-0.35} tone="accent" show={pouring} draw />
      <Label x={500} y={690} size="sm" tone="accent" show={pouring}>pour: pop all from inbox, push all onto outbox</Label>

      {[1, 2, 3, 4].map((v) => {
        const w = where(v);
        if (!w) return null;
        const leaving = st.done.includes(v) && st.done[st.done.length - 1] === v && s >= 3;
        return <Box key={`v${v}`} x={w.x} y={w.y} w={w.tone === 'success' ? 60 : 110} h={52} label={String(v)} mono tone={w.tone} fill="soft" from="down" delay={w.delay} glow={leaving && s !== 4} glowTone="success" />;
      })}

      <Label x={500} y={700} size="sm" tone="accent" show={s === 8}>each item: pushed once, poured once, popped once → amortized O(1)</Label>
    </>
  );
}

export default defineChapter({
  title: 'Pour to reverse',
  steps: [
    { caption: 'A stack gives back the newest item; a queue must give back the oldest. Can two stacks act as one queue? Use an **inbox** stack for arrivals and an **outbox** stack for departures.', duration: 9000 },
    { caption: 'Enqueue 1, 2, 3: each one is simply pushed onto the inbox. 3 is on top, but 1 must leave first.', duration: 7000 },
    { caption: 'Dequeue. The outbox is empty, so **pour**: pop every item off the inbox and push it onto the outbox. Pouring reverses the order, so 1, the oldest, lands on top.', duration: 10000 },
    { caption: 'Now pop the outbox: 1 leaves first, exactly as a queue should.', duration: 6000 },
    { caption: 'Enqueue 4. New arrivals always go onto the inbox, even while the outbox still holds 2 and 3.', duration: 7000 },
    {
      caption: 'Dequeue again. The outbox is **not** empty, so there is no pour: just pop its top, 2. Items already in the outbox are older than anything in the inbox.',
      duration: 9500,
      checkpoint: { prompt: 'Inbox: [4]. Outbox: [3, 2] with 2 on top. What does the next dequeue return?', options: ['4, the newest', '2, the top of the outbox', '3'], answer: 1, explanation: 'Only pour when the outbox is empty. Its top, 2, is the oldest item still waiting.' },
    },
    { caption: 'Dequeue: 3 comes off the outbox. Now the outbox is empty.', duration: 5500 },
    { caption: 'Dequeue once more: the outbox is empty, so pour again. 4 moves across and leaves. The output is 1, 2, 3, 4: first in, first out.', duration: 8500 },
    { caption: 'One pour can move many items, so a single dequeue can cost O(n). But each item is pushed once, poured once and popped once, so on average every operation is O(1): **amortized O(1)**.', duration: 10000 },
    { caption: 'Interview answer: push to an inbox stack; to dequeue, pop from an outbox stack, pouring the inbox into it only when it is empty. Amortized O(1) per operation. The reverse trick, a stack from queues, rotates the queue after each push and costs O(n) per push.', duration: 12000 },
  ],
  Scene,
});
