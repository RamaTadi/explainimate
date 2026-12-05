'use client';
import { Arrow, Box, Cells, CodeBlock, Label, Queue, SceneTitle, defineChapter, useLessonClock } from '@/lesson';
import type { QueueItem, Tone } from '@/lesson';

const item = (n: number): QueueItem => ({ id: `j${n}`, label: String(n) });

const LIST_CODE = `if items:          # both see 1 item
    items.pop(0)   # the second pop fails`;

const NOTES: Record<number, { text: string; tone: Tone }> = {
  0: { text: 'a producer makes work; consumers do it', tone: 'muted' },
  1: { text: 'put(): items join the back of the line', tone: 'accent' },
  2: { text: 'get(): each item goes to exactly one consumer', tone: 'success' },
  3: { text: 'first in, first out: 3 comes out next', tone: 'success' },
  4: { text: 'empty queue: get() waits, using no processor time', tone: 'warning' },
  5: { text: 'put(4) wakes one waiting consumer', tone: 'success' },
  6: { text: 'a plain list: check, then take, is a race', tone: 'danger' },
  7: { text: 'maxsize=3 and full: put() waits for space', tone: 'warning' },
};

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const summary = c.at(8);
  const listStep = s === 6;
  const queueOn = !summary && !listStep;

  const items = c.pick<QueueItem[]>({ 0: [], 1: [item(1), item(2), item(3)], 2: [item(3)], 3: [], 5: [], 7: [item(5), item(6), item(7)] });
  const cap = s === 7 ? 3 : 4;
  const c1 = c.pick<string>({ 0: 'idle', 2: 'got 1', 3: 'got 3', 4: 'get(): waiting', 7: 'working' });
  const c2 = c.pick<string>({ 0: 'idle', 2: 'got 2', 4: 'get(): waiting', 5: 'got 4', 7: 'working' });
  const prod = c.pick<string>({ 0: 'makes work', 1: 'put 1, 2, 3', 2: 'makes work', 5: 'put(4)', 7: 'put(8): waiting' });
  const waitC = (on: boolean) => (on ? 'warning' : 'info');

  return (
    <>
      <SceneTitle sub="producers put work in, consumers get it out">queue.Queue</SceneTitle>

      {/* producer on the right: items enter at the back */}
      <Box x={860} y={380} w={220} h={110} label="producer" sub={prod} mono tone={s === 7 ? 'warning' : 'accent'} dashed={s === 7} glow={s === 1 || s === 5} show={queueOn} />
      <Arrow from={[745, 380]} to={[705, 380]} tone="accent" show={queueOn && (s === 1 || s === 5)} />

      <Queue items={items} x={305} y={380} slot={96} capacity={cap} label={s === 7 ? 'jobs = Queue(maxsize=3)' : 'jobs = Queue()'} show={queueOn} />

      {/* consumers on the left: items leave at the front */}
      <Box x={140} y={270} w={220} h={100} label="consumer 1" sub={c1} mono tone={waitC(s === 4)} dashed={s === 4} glow={s === 2 || s === 3} show={queueOn} />
      <Box x={140} y={490} w={220} h={100} label="consumer 2" sub={c2} mono tone={waitC(s === 4)} dashed={s === 4} glow={s === 2 || s === 5} show={queueOn} />
      <Arrow from={[300, 360]} to={[255, 310]} tone="success" show={queueOn && (s === 2 || s === 3)} />
      <Arrow from={[300, 400]} to={[255, 450]} tone="success" show={queueOn && (s === 2 || s === 5)} />

      {/* the plain-list race */}
      <Cells values={[4]} keys={['j4']} x={455} y={300} cell={90} label="items (a plain list)" show={listStep} />
      <Box x={200} y={300} w={220} h={90} label="consumer 1" sub="sees 1 item" mono tone="info" show={listStep} />
      <Box x={800} y={300} w={220} h={90} label="consumer 2" sub="sees 1 item" mono tone="info" show={listStep} />
      <Arrow from={[315, 300]} to={[445, 300]} tone="danger" show={listStep} />
      <Arrow from={[685, 300]} to={[555, 300]} tone="danger" show={listStep} />
      <CodeBlock x={170} y={430} w={660} lineH={40} code={LIST_CODE} lineNumbers={false} show={listStep} />

      {Object.entries(NOTES).map(([k, n]) => (
        <Label key={k} x={500} y={680} size="sm" weight={620} tone={n.tone} wrap={900} show={!summary && s === Number(k)}>
          {n.text}
        </Label>
      ))}

      {/* summary */}
      <Label x={500} y={250} size="lg" weight={650} show={summary}>
        Hand work over with a queue
      </Label>
      <Label x={500} y={350} size="md" tone="accent" wrap={820} show={summary} delay={0.2}>
        put() and get() lock for you: each item goes to one consumer
      </Label>
      <Label x={500} y={450} size="md" tone="warning" wrap={820} show={summary} delay={0.4}>
        get() waits when empty; put() waits when a maxsize queue is full
      </Label>
      <Label x={500} y={550} size="sm" tone="muted" wrap={780} show={summary} delay={0.6}>
        stop consumers with a special value such as None
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Producers and consumers',
  steps: [
    { caption: 'One thread, the **producer**, creates work. Two threads, the **consumers**, do it. How do we hand work between them safely? With `queue.Queue`.', duration: 8000 },
    { caption: 'The producer calls `jobs.put(...)` three times. Each item joins the **back** of the line.' },
    { caption: 'Each consumer calls `jobs.get()` and takes the item at the **front**. The queue locks inside, so every item goes to **exactly one** consumer.', duration: 8500 },
    { caption: 'It is **first in, first out**: items leave in the order they arrived. Consumer 1 is free again, so it gets 3.' },
    {
      caption: 'The queue is now empty, and both consumers call `get()` again. They **wait**: they sleep and use no processor time.',
      duration: 8000,
      checkpoint: {
        prompt: 'The queue is empty and a consumer calls jobs.get(). What happens?',
        options: ['It raises an error', 'It returns None', 'It waits until an item arrives'],
        answer: 2,
        explanation: 'get() blocks: the thread sleeps until a producer puts something in.',
      },
    },
    { caption: 'The producer puts 4. One waiting consumer **wakes up** and gets it. Nobody had to keep checking.' },
    { caption: 'Why not a plain list? A consumer would write `if items: items.pop(0)`. Two consumers can both see the one item, and both try to take it. The second `pop` fails: a race condition.', duration: 10000 },
    { caption: 'A queue can also have a size limit: `Queue(maxsize=3)`. When it is full, `put()` **waits**. A fast producer is slowed down to the consumers\' pace, so work cannot pile up.', duration: 9500 },
    { caption: 'Remember: connect producer and consumer threads with a `queue.Queue`. It does the locking, `get` waits when empty, and `maxsize` makes `put` wait when full.', duration: 8500 },
  ],
  Scene,
});
