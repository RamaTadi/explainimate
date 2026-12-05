'use client';
import { Arrow, BarChart, Box, Callout, CodeBlock, Label, SceneTitle, Table, defineChapter, useLessonClock } from '@/lesson';
import type { Tone } from '@/lesson';

const TREE = [
  { id: 'main', x: 500, y: 230, label: 'main()', t: '1.22 s' },
  { id: 'load', x: 270, y: 380, label: 'load_users()', t: '0.00 s' },
  { id: 'find', x: 730, y: 380, label: 'find_matches()', t: '1.21 s' },
  { id: 'known', x: 730, y: 530, label: 'is_known()', t: '1.20 s' },
];

const CMD = 'python -m cProfile -s cumulative report.py';

const ROWS = [
  ['main', 1, '0.00', '1.22'],
  ['find_matches', 1, '0.01', '1.21'],
  ['is_known', 20000, '1.20', '1.20'],
  ['load_users', 1, '0.00', '0.00'],
] as const;

const HOT = `def is_known(name, known):
    return name in known    # known is a list`;

const TIMEIT = `timeit.timeit(lambda: "user9999" in as_list, number=1000)
timeit.timeit(lambda: "user9999" in as_set, number=1000)`;

const LOOP = ['measure', 'find hotspot', 'fix only it', 'measure again'];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const treeOn = s === 0;
  const colHl = c.pick<Record<number, Tone>>({ 0: {}, 2: { 3: 'info' }, 3: { 2: 'accent' }, 5: {} });
  return (
    <>
      <SceneTitle sub="find where the time goes, then compare fixes">Measure, don't guess</SceneTitle>

      {/* step 0: the program as a call tree, nothing measured yet */}
      {TREE.map((n) => (
        <Box key={n.id} x={n.x} y={n.y} w={250} h={76} label={n.label} mono labelSize="sm" sub="time: ?" tone="muted" show={treeOn} />
      ))}
      <Arrow from={[460, 268]} to={[310, 342]} tone="faint" show={treeOn} />
      <Arrow from={[540, 268]} to={[690, 342]} tone="faint" show={treeOn} />
      <Arrow from={[730, 418]} to={[730, 492]} tone="faint" show={treeOn} />
      <Label x={270} y={560} size="sm" tone="muted" wrap={380} show={treeOn}>
        report.py is slow. Which function is to blame?
      </Label>

      {/* steps 1-4: run the profiler and read its table */}
      <CodeBlock x={60} y={150} w={880} lang="bash" lineNumbers={false} code={CMD} title="terminal" show={s >= 1 && s <= 4} />
      <Table
        x={60}
        y={300}
        colW={[300, 180, 190, 190]}
        columns={['function', 'ncalls', 'tottime (s)', 'cumtime (s)']}
        rows={ROWS.map((r) => [...r])}
        highlightCols={colHl}
        highlightRows={s === 4 ? { 2: 'danger' } : {}}
        show={s >= 2 && s <= 4}
      />
      <Label x={500} y={650} size="sm" tone="info" wrap={860} show={s === 2}>
        cumtime = the function's own time + every function it calls
      </Label>
      <Label x={500} y={650} size="sm" tone="accent" wrap={860} show={s === 3}>
        tottime = time spent inside the function itself
      </Label>
      <Callout at={[680, 640]} target={[470, 498]} width={440} tone="danger" text="called 20,000 times, almost all of the run" show={s === 4} />
      <Label x={60} y={600} anchor="start" size="xs" tone="faint" show={s >= 2 && s <= 4}>
        times from one run; yours will differ
      </Label>

      {/* step 5: inside the hotspot */}
      <CodeBlock x={60} y={160} w={880} code={HOT} highlight={[2]} highlightTone="danger" title="the hotspot" show={s === 5} />
      <Label x={500} y={380} size="sm" tone="muted" wrap={860} show={s === 5}>
        name in known on a list checks the items one by one, on every one of 20,000 calls
      </Label>
      <Box x={500} y={500} w={620} h={84} label="fix: make known a set" sub="a set finds an item directly, without scanning" tone="success" fill="soft" show={s === 5} />

      {/* steps 6-7: compare old and new with timeit */}
      <CodeBlock x={40} y={150} w={920} size="xs" lineH={36} lineNumbers={false} code={TIMEIT} title="timeit: run each snippet 1000 times" show={s === 6 || s === 7} />
      <BarChart
        x={250}
        y={390}
        w={500}
        h={190}
        max={80}
        bars={[
          { label: 'list lookup', value: 70, tone: 'danger' },
          { label: 'set lookup', value: s >= 6 ? 0.04 : 0, tone: 'success' },
        ]}
        format={(v) => `${v} ms`}
        show={s === 6 || s === 7}
      />
      <Label x={60} y={330} anchor="start" size="xs" tone="faint" show={s === 6 || s === 7}>
        total time for 1000 runs, on one laptop
      </Label>
      <Label x={500} y={680} size="sm" tone="muted" wrap={860} show={s === 7}>
        one time.time() reading includes whatever else the computer was doing; timeit repeats to smooth that out
      </Label>

      {/* step 8: the loop */}
      {LOOP.map((l, i) => (
        <Box key={l} x={140 + i * 240} y={330} w={200} h={84} label={l} labelSize="sm" tone={i === 1 ? 'accent' : 'ink'} fill={i === 1 ? 'soft' : 'surface'} show={s >= 8} delay={i * 0.15} />
      ))}
      {[0, 1, 2].map((i) => (
        <Arrow key={i} from={[244 + i * 240, 330]} to={[276 + i * 240, 330]} tone="muted" show={s >= 8} />
      ))}
      <Label x={500} y={470} size="sm" tone="success" wrap={860} show={s >= 8}>
        after re-profiling: same output, 1.22 s down to 0.01 s
      </Label>
      <Label x={500} y={540} size="sm" tone="muted" wrap={860} show={s >= 8}>
        speeding up code that was not slow wastes effort and adds risk
      </Label>
    </>
  );
}

export default defineChapter({
  title: "Measure, don't guess",
  steps: [
    { caption: 'A report script is too slow. It is made of a few functions. You could guess which one is to blame, but guesses about speed are often wrong. Measure first.' },
    { caption: 'A **profiler** runs your program and records how long each function takes and how often it is called. Python includes one called **cProfile**; `-s cumulative` sorts its report by total time.' },
    { caption: 'It prints one row per function. `cumtime` is a function\'s own time **plus** the time of everything it calls. That is why `main` looks expensive: it calls everything.' },
    { caption: '`tottime` is the time spent **inside** the function itself, not in the functions it calls. That column points at where the work really happens.' },
    {
      caption: '`is_known` is the **hotspot**: it is called 20,000 times and uses almost all of the run on its own. Fixing anything else would barely change the total.',
      duration: 8000,
      checkpoint: {
        prompt: 'Which function should you fix first?',
        options: ['main', 'find_matches', 'is_known', 'load_users'],
        answer: 2,
        explanation: 'is_known has almost all of the tottime: 1.20 s of its own, across 20,000 calls. main and find_matches only look large because they call it.',
      },
    },
    { caption: 'Inside it, `name in known` searches a **list**, which checks items one by one. A **set**, a collection built for fast lookups, finds an item directly. That is the fix.' },
    { caption: 'Before trusting the fix, compare the two versions with **timeit**. It runs a small snippet many times and reports the total, so one slow moment does not decide the result.', duration: 8000 },
    { caption: 'Why not time one run with `time.time()`? A single reading includes whatever else the computer was doing. Repeating the code smooths that noise out.' },
    { caption: 'The habit interviewers look for: **measure, find the hotspot, fix only that, measure again**, and check the output did not change.', duration: 8000 },
  ],
  Scene,
});
