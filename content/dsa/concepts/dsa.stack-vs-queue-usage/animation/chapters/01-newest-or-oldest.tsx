'use client';
import { Box, Label, Queue, SceneTitle, Swimlane, Travel, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   stack side info · queue side warning · the item that leaves next success
 *   the deciding question accent
 */

const STACK_X = 150;
const BASE_Y = 430;
const ROW_H = 56;
const EDITS = ['type H', 'type i', 'bold'];

const QX = 540;
const QY = 330;
const PRINTER: readonly [number, number] = [900, QY];

const STACK_USES = ['undo / redo', 'browser back button', 'function calls (call stack)', 'depth-first search (DFS)'];
const QUEUE_USES = ['printer jobs', 'breadth-first search (BFS)', 'task and message queues', 'customers waiting in line'];
const USE_Y = (i: number) => 545 + i * 48;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const edits = c.pick<number>({ 0: 0, 1: 3, 2: 2 });
  const jobs = c.pick<readonly string[]>({ 0: [], 3: ['A', 'B', 'C'], 4: ['B', 'C'] });
  const stackOn = s <= 2 || s >= 5;
  const queueOn = s >= 3;
  const uses = s >= 6;
  const pick: Tone = 'success';

  return (
    <>
      <SceneTitle sub="ask: should the newest or the oldest item go next?">Where stacks and queues appear</SceneTitle>

      <Swimlane x={30} y={140} w={455} h={590} title="Stack: last in, first out" sub="the newest item leaves first" tone="info" active={s <= 2 || s === 5} dim={!stackOn} />
      <Swimlane x={515} y={140} w={455} h={590} title="Queue: first in, first out" sub="the oldest item leaves first" tone="warning" active={s === 3 || s === 4 || s === 5} dim={!queueOn} />

      {/* stack demo: an editor's undo history */}
      <Label x={STACK_X} y={262} size="xs" tone="faint">undo history</Label>
      <Box x={STACK_X} y={BASE_Y - ROW_H} w={200} h={ROW_H * 3 + 18} tone="faint" fill="none" dashed radius={14} />
      {EDITS.slice(0, edits).map((e, i) => (
        <Box key={e} x={STACK_X} y={BASE_Y - i * ROW_H} w={176} h={48} label={e} labelSize="sm" mono tone="info" fill="soft" from="down" delay={s === 1 ? i * 0.35 : 0} />
      ))}
      {s >= 2 && <Travel key="undo" path={[[STACK_X, BASE_Y - 2 * ROW_H], [STACK_X, 250], [370, 250], [370, BASE_Y - 2 * ROW_H]]} label="bold" tone={pick} w={130} h={46} duration={1.4} delay={0.3} glow={s === 2} />}
      <Label x={370} y={BASE_Y - ROW_H} size="sm" tone="success" show={s >= 2} delay={1.6}>undone</Label>

      {/* queue demo: a printer's job queue */}
      <Queue items={jobs.map((j) => ({ id: j, label: j, tone: 'warning' as Tone }))} x={QX} y={QY} capacity={3} label="print queue" show={queueOn} />
      <Box x={PRINTER[0]} y={PRINTER[1]} w={110} h={84} label="printer" labelSize="sm" tone="warning" fill="surface" show={queueOn} />
      {s >= 4 && <Travel key="print" path={[[QX + 50, QY], [QX + 50, 420], [PRINTER[0], 420], [PRINTER[0], PRINTER[1] + 60]]} label="A" tone={pick} w={60} h={46} duration={1.4} delay={0.2} absorb glow={s === 4} />}
      <Label x={PRINTER[0]} y={440} size="sm" tone="success" show={s >= 4} delay={1.7}>printing A</Label>

      {/* the deciding question */}
      <Box x={257} y={520} w={380} h={56} label="newest next → stack" labelSize="sm" tone="accent" fill="soft" show={s === 5} glow />
      <Box x={742} y={520} w={380} h={56} label="oldest next → queue" labelSize="sm" tone="accent" fill="soft" show={s === 5} glow delay={0.4} />

      {/* where each appears */}
      {STACK_USES.map((u, i) => (
        <Label key={u} x={56} y={USE_Y(i)} anchor="start" size="sm" tone={s === 7 && i === 3 ? 'accent' : 'info'} show={uses} delay={i * 0.25}>{u}</Label>
      ))}
      {QUEUE_USES.map((u, i) => (
        <Label key={u} x={541} y={USE_Y(i)} anchor="start" size="sm" tone={s === 7 && i === 1 ? 'accent' : 'warning'} show={uses} delay={0.2 + i * 0.25}>{u}</Label>
      ))}
      <Label x={56} y={495} anchor="start" size="sm" mono tone="muted" show={s >= 8}>stack.append / stack.pop</Label>
      <Label x={541} y={495} anchor="start" size="sm" mono tone="muted" show={s >= 8}>q.append / q.popleft</Label>
    </>
  );
}

export default defineChapter({
  title: 'Newest or oldest?',
  steps: [
    { caption: 'A **stack** hands back the newest item first (last in, first out). A **queue** hands back the oldest item first (first in, first out). Here is where each one shows up in real programs.', duration: 9000 },
    { caption: 'A text editor records every edit on a stack: type H, type i, then make it bold. Each new edit goes on top.', duration: 7000 },
    {
      caption: 'Press undo: the editor pops the top of the stack, so the **most recent** edit, bold, is undone first. Press again and "type i" goes next.',
      duration: 8500,
      checkpoint: { prompt: 'The history is type H, type i, bold (bold is newest). You press undo once. What is undone?', options: ['type H, the oldest edit', 'bold, the newest edit', 'All three edits'], answer: 1, explanation: 'Undo must reverse the last thing you did, so it takes the newest edit: exactly what a stack pop returns.' },
    },
    { caption: 'A printer keeps its jobs in a queue. Jobs A, B and C join at the back in the order people pressed print.', duration: 6500 },
    { caption: 'The printer takes job A from the front: the job that has waited **longest**. Fairness means oldest first, so a queue is the right fit.', duration: 7500 },
    { caption: 'So the deciding question is simple: should the **newest** waiting item go next, or the **oldest**? Newest means a stack; oldest means a queue.', duration: 8000 },
    { caption: 'Stacks appear wherever you must go back to the most recent thing: undo, the browser back button, and the call stack that tracks which function to return to. Queues appear wherever items are served in arrival order.', duration: 10000 },
    { caption: 'Graph search shows both. **Depth-first search** (DFS) follows one path deep and backs up to the newest branch: a stack. **Breadth-first search** (BFS) visits the nearest places first, in the order found: a queue.', duration: 10500 },
    { caption: 'In Python, a list works as a stack (`append` and `pop`). For a queue use `collections.deque` (`append` and `popleft`). Interview answer: newest first means a stack, as in undo, back and DFS; oldest first means a queue, as in BFS and job scheduling.', duration: 11000 },
  ],
  Scene,
});
