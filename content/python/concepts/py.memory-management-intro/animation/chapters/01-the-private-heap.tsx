'use client';
import { Box, Label, Memory, SceneTitle, defineChapter, useLessonClock } from '@/lesson';
import type { MemFrame, MemObject, Tone } from '@/lesson';

const OLD: MemObject = { id: 'old', x: 700, y: 250, type: 'list', value: '[90, 85, 77]', w: 280 };
const NEW: MemObject = { id: 'new', x: 700, y: 380, type: 'list', value: '[100]', w: 280 };
const BIG: MemObject = { id: 'big', x: 700, y: 520, type: 'list', value: '[0, 1, …, 999]', w: 300 };
const LOG: MemObject = { id: 'log', x: 700, y: 520, type: 'list', value: '[r1, r2, r3, …]', w: 300, tone: 'warning' };

const main = (vars: MemFrame['vars']): MemFrame => ({ id: 'main', name: 'main program', vars });

const STATES: Record<number, { frames: MemFrame[]; objects: MemObject[] }> = {
  0: { frames: [main([{ name: 'scores', ref: 'old' }])], objects: [OLD] },
  1: { frames: [main([{ name: 'scores', ref: 'new' }])], objects: [OLD, NEW] },
  2: { frames: [main([{ name: 'scores', ref: 'new' }])], objects: [{ ...OLD, tone: 'warning' }, NEW] },
  3: { frames: [main([{ name: 'scores', ref: 'new' }])], objects: [{ ...OLD, freed: true }, NEW] },
  4: {
    frames: [main([{ name: 'scores', ref: 'new' }]), { id: 'total', name: 'total() call', tone: 'accent', vars: [{ name: 'data', ref: 'big', tone: 'accent' }] }],
    objects: [NEW, BIG],
  },
  5: { frames: [main([{ name: 'scores', ref: 'new' }])], objects: [NEW, { ...BIG, freed: true }] },
  6: { frames: [main([{ name: 'scores', ref: 'new' }, { name: 'log', ref: 'log', tone: 'warning' }])], objects: [NEW, LOG] },
};

const NOTES: Record<number, { text: string; tone: Tone }> = {
  0: { text: 'scores = [90, 85, 77]: Python reserves heap space for a new list', tone: 'muted' },
  1: { text: 'scores = [100]: the name moves to another new list', tone: 'muted' },
  2: { text: 'the old list: is anything still referring to it?', tone: 'warning' },
  3: { text: 'no references left, so Python frees it; the space is reused', tone: 'danger' },
  4: { text: 'total() runs: its frame holds the name data', tone: 'accent' },
  5: { text: 'the call ends: frame gone, last reference gone, list freed', tone: 'danger' },
  6: { text: 'still referenced = still alive: a growing list is never freed', tone: 'warning' },
};

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const st = c.pick(STATES);
  return (
    <>
      <SceneTitle sub="Python reserves space for objects and frees it when nothing refers to them">Python manages memory</SceneTitle>

      <Box x={700} y={410} w={420} h={430} radius={22} fill="none" dashed tone="muted" />
      <Label x={700} y={655} size="xs" tone="faint">
        private heap: memory Python owns and manages
      </Label>

      <Memory top={190} frameX={40} frameW={300} heapLabel={false} frames={st.frames} objects={st.objects} />

      {Object.entries(NOTES).map(([k, n]) => (
        <Label key={k} x={500} y={710} size="sm" weight={620} tone={n.tone} wrap={920} show={s === Number(k)}>
          {n.text}
        </Label>
      ))}
    </>
  );
}

export default defineChapter({
  title: 'The private heap',
  steps: [
    { caption: 'Names live on the left, in **frames**: one for the main program, one for each running function call. Objects live on the right, in the **private heap**, memory that Python owns. `scores = [90, 85, 77]` makes Python reserve space there for a new list.', duration: 9500 },
    { caption: '`scores = [100]` creates another list and moves the name to it. You never asked for memory or gave any back; Python did both.' },
    {
      caption: 'Look at the old list. No name and no other object refers to it any more.',
      checkpoint: {
        prompt: 'Nothing refers to the old list. What happens to it?',
        options: ['It stays until the program ends', 'Python frees it automatically', 'You must call del on it'],
        answer: 1,
        explanation: 'An object lives only while something refers to it. Once the last reference is gone, Python frees it and reuses the space.',
      },
    },
    { caption: 'With no references left, Python **frees** the old list, and that space can hold new objects. The next lessons show how Python notices: reference counting, plus a garbage collector.', duration: 8500 },
    { caption: 'Calling `total()` adds a frame for that call. Inside it, `data = list(range(1000))` makes a big list in the heap, referred to only by the local name `data`.' },
    { caption: 'When `total()` returns, its frame disappears, and with it the only reference to the big list. Python frees the list. Locals clean up after themselves.', duration: 8000 },
    { caption: 'What is still your job: Python frees only what nothing refers to. A global `log` list that gets an item on every request keeps them all alive, so memory keeps growing.', duration: 8500 },
  ],
  Scene,
});
