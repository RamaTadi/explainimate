'use client';
import { Box, CodeBlock, Label, SceneTitle, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones: newly pushed items ink · poured items info · item being returned success · poured too early danger
 */

const CODE = 'def push(self, x):\n    self.inbox.append(x)\n\ndef peek(self):\n    if not self.outbox:\n        while self.inbox:\n            self.outbox.append(self.inbox.pop())\n    return self.outbox[-1]\n\ndef pop(self):\n    self.peek()\n    return self.outbox.pop()';
const Y = 588;
const OUT = 700;
type Zone = 'in' | 'out' | 'gone';
type Spot = [Zone, number];
const xy = ([z, i]: Spot): [number, number] => (z === 'in' ? [105 + i * 82, Y] : z === 'out' ? [585 + i * 82, Y] : [245 + i * 82, OUT]);
/** Where each item is, by step. */
const SPOTS: Record<string, Record<number, Spot>> = {
  A: { 1: ['in', 0], 2: ['out', 2], 4: ['gone', 0] },
  B: { 1: ['in', 1], 2: ['out', 1], 6: ['gone', 1] },
  C: { 1: ['in', 2], 2: ['out', 0] },
  D: { 5: ['in', 0], 7: ['out', 1], 8: ['in', 0] },
};
const LOG: [string, number, string][] = [['push A, B, C', 1, ''], ['peek()', 2, 'A'], ['pop()', 4, 'A'], ['push D', 5, ''], ['pop()', 6, 'B']];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const delayOf = (k: string) => (s === 1 ? 0.4 + 'ABC'.indexOf(k) * 0.7 : s === 2 ? 0.6 + 'CBA'.indexOf(k) * 0.9 : c.during(4, 7) ? 0.7 : 0);
  const toneOf = (k: string, zone: Zone): Tone => (s === 7 && k === 'D' ? 'danger' : zone === 'gone' || (s === 3 && k === 'A') ? 'success' : zone === 'out' ? 'info' : 'ink');

  return (
    <>
      <SceneTitle sub="oldest out first, using only two stacks">A queue from two stacks</SceneTitle>
      <CodeBlock x={30} y={125} w={757} lineH={28} code={CODE} focus highlight={c.pick<number[]>({ 0: [], 1: [1, 2], 2: [4, 5, 6, 7], 3: [8], 4: [10, 11, 12], 5: [1, 2], 6: [5, 10, 11, 12], 7: [5], 8: [] })} highlightTone={s === 7 ? 'danger' : 'accent'} />

      <Label x={806} y={145} anchor="start" size="sm" tone="muted" show={s >= 1}>calls</Label>
      {LOG.map(([call, at, ret], i) => (
        <g key={i}>
          <Label x={806} y={195 + i * 46} anchor="start" size="sm" mono tone={s === at || (s === 3 && at === 2) ? 'accent' : 'ink'} show={s >= at}>{call}</Label>
          <Label x={905} y={195 + i * 46} anchor="start" size="sm" mono weight={650} tone="success" show={ret !== '' && s >= (at === 2 ? 3 : at)} delay={s === at ? 1.5 : 0.4}>{`→ ${ret}`}</Label>
        </g>
      ))}

      <Box x={228} y={Y} w={340} h={86} dashed tone="faint" fill="none" />
      <Box x={708} y={Y} w={340} h={86} dashed tone="faint" fill="none" />
      <Label x={60} y={Y - 64} anchor="start" size="sm" mono tone="muted">inbox</Label>
      <Label x={398} y={Y - 64} anchor="end" size="xs" tone="faint">top of stack is on the right</Label>
      <Label x={540} y={Y - 64} anchor="start" size="sm" mono tone="muted">outbox</Label>
      <Label x={878} y={Y - 64} anchor="end" size="xs" tone="faint">top on the right</Label>
      <Label x={60} y={OUT} anchor="start" size="sm" tone="muted" show={c.during(4, 6)}>popped</Label>

      {Object.entries(SPOTS).map(([k, frames]) => {
        const from = Number(Object.keys(frames)[0]);
        const spot = c.pick(frames);
        const [x, y] = xy(spot);
        const show = s >= from && !(spot[0] === 'gone' && s >= 7);
        return <Box key={k} x={x} y={y} w={72} h={64} label={k} mono tone={toneOf(k, spot[0])} fill={spot[0] === 'in' && s !== 7 ? 'surface' : 'soft'} show={show} delay={delayOf(k)} glow={s === 3 && k === 'A'} glowTone="success" />;
      })}

      <Label x={60} y={OUT} anchor="start" size="sm" tone="danger" weight={650} show={s === 7} delay={1.5}>D arrived last, but now sits on top of C and would leave first</Label>
      <Label x={60} y={OUT} anchor="start" size="sm" tone="success" weight={650} show={s >= 8}>each item: pushed once, poured once, popped once</Label>
    </>
  );
}

export default defineChapter({
  title: 'Build a queue from two stacks',
  steps: [
    { caption: 'A queue returns the **oldest** item first. A stack returns the **newest**. Build a queue that keeps its items in two stacks: `inbox` and `outbox`.', duration: 9000 },
    { caption: '`push` is easy: put the item on top of `inbox`. After A, B and C, the newest one, C, is on top.', duration: 7000 },
    { caption: '`peek` must return the oldest item, A, but it is at the bottom. `outbox` is empty, so **pour**: take items off `inbox` one by one and stack them on `outbox`.', duration: 10000 },
    { caption: 'Pouring reversed the order. A is on top of `outbox`, so `peek` returns **A** and leaves it there.', duration: 7000 },
    { caption: '`pop` calls `peek` first, so the pouring code is written once. Nothing needs pouring now. A is removed and returned.', duration: 8000 },
    { caption: 'D arrives. It goes onto `inbox`, as every new item does.', duration: 5500 },
    {
      caption: '`outbox` still holds items, so there is **no pour**. Its top item, B, is the oldest one left.',
      duration: 7500,
      checkpoint: {
        prompt: 'inbox holds D, and outbox holds C with B on top. What does pop() return?',
        options: ['D', 'C', 'B'],
        answer: 2,
        explanation: 'outbox is not empty, so nothing is poured. pop takes its top item, B, which is the oldest.',
      },
    },
    { caption: 'The trap is pouring too early. If D were poured now, it would land on top of C and leave **before** it. So pour only when `outbox` is empty.', duration: 9500 },
    { caption: 'In the interview: one `pop` may move many items, but each item is poured only once. Over many calls the average cost per call is **O(1)**.', duration: 9000 },
  ],
  Scene,
});
