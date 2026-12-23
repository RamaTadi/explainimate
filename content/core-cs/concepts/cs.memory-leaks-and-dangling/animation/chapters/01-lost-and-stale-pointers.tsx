'use client';
import { Arrow, Box, Cells, Label, Meter, SceneTitle, Swimlane, Table, Travel, defineChapter, useLessonClock } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   pointer variables ink · live heap blocks info · another owner's block success
 *   leaked blocks and crashes danger · a dangling pointer warning · the statement running accent
 * Block positions and sizes are illustrative.
 */

const STATEMENT: Record<number, string> = {
  0: 'char *p = malloc(100);',
  1: 'p = malloc(100);',
  2: 'for (...) { p = malloc(100); }',
  3: 'seen.append(request)   # Python',
  4: 'char *q = malloc(100);  free(q);',
  5: "char *d = malloc(100);  q[0] = 'x';",
  6: "char *r = NULL;  r[0] = 'x';",
};

const VAR_X = 170;
const ROW1 = 330;
const ROW2 = 470;
const BX = [520, 700, 880];
const block = (x: number, y: number) => [x - 80, y] as const;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const leak = s <= 2;
  const dangle = s === 4 || s === 5;
  const ptr = s <= 2 || s === 4 || s === 5;

  return (
    <>
      <SceneTitle sub="pointers that are lost, stale or empty">Leaks, dangling pointers, segfaults</SceneTitle>

      <Box x={500} y={185} w={900} h={56} label={STATEMENT[s] ?? ''} labelSize="sm" mono tone="accent" fill="soft" show={s <= 6} />
      <Swimlane x={360} y={240} w={610} h={330} title="heap" tone="info" show={ptr} />

      {/* leak */}
      <Box x={VAR_X} y={ROW1} w={140} h={60} tag="pointer" label="p" mono tone="ink" fill="surface" show={leak} />
      <Box x={BX[1]!} y={ROW1} w={150} h={80} label="block 1" labelSize="sm" sub={s >= 1 ? 'no pointer left' : 'in use'} tone={s >= 1 ? 'danger' : 'info'} fill="soft" show={leak} glow={s === 1} glowTone="danger" />
      <Box x={BX[0]!} y={ROW2} w={150} h={80} label="block 2" labelSize="sm" sub="in use" tone="info" fill="soft" show={leak && s >= 1} delay={s === 1 ? 0.3 : 0} />
      <Arrow from={[VAR_X + 70, ROW1]} to={s >= 1 ? block(BX[0]!, ROW2) : block(BX[1]!, ROW1)} tone="ink" show={leak} delay={s === 1 ? 0.6 : 0} />
      {([[BX[2]!, ROW1], [BX[1]!, ROW2], [BX[2]!, ROW2]] as const).map(([x, y], i) => (
        <Box key={i} x={x} y={y} w={150} h={80} label="leaked" labelSize="sm" tone="danger" fill="soft" show={s === 2} delay={0.4 + i * 0.4} />
      ))}
      <Meter x={380} y={640} w={570} h={20} value={c.pick<number>({ 0: 0.1, 1: 0.2, 2: 0.75 })} tone="danger" label="heap memory in use" duration={2} show={leak} />

      {/* garbage-collected leak */}
      <Label x={500} y={300} size="sm" tone="muted" wrap={820} show={s === 3}>
        seen: a list that only ever grows
      </Label>
      <Cells x={140} y={400} values={['r1', 'r2', 'r3', 'r4', 'r5', 'r6', 'r7', 'r8', 'r9']} cell={74} stagger={0.25} show={s === 3} />
      <Label x={500} y={520} size="sm" tone="danger" wrap={820} show={s === 3} delay={2.2}>
        still referenced, so the garbage collector must keep every item
      </Label>

      {/* dangling */}
      <Box x={VAR_X} y={ROW1} w={140} h={60} tag="pointer" label="q" mono tone={dangle ? 'warning' : 'ink'} fill="surface" show={dangle} />
      <Box x={VAR_X} y={ROW2} w={140} h={60} tag="pointer" label="d" mono tone="ink" fill="surface" show={s === 5} />
      <Box x={BX[1]!} y={ROW1} w={170} h={86} label={s === 5 ? "d's data" : 'freed'} sub={s === 5 ? "now d's block" : 'given back'} labelSize="sm" tone={s === 5 ? 'success' : 'faint'} fill={s === 5 ? 'soft' : 'none'} dashed={s === 4} show={dangle} glow={s === 5} glowTone="danger" />
      <Arrow from={[VAR_X + 70, ROW1]} to={[BX[1]! - 87, ROW1]} tone="warning" dashed show={dangle} />
      <Label x={VAR_X} y={ROW1 + 56} size="xs" tone="warning" show={dangle} delay={0.6}>
        still holds the old address
      </Label>
      <Arrow from={[VAR_X + 70, ROW2]} to={[BX[1]! - 87, ROW1 + 30]} tone="ink" show={s === 5} />
      {s === 5 && <Travel key="write" path={[[VAR_X + 70, ROW1 - 40], [BX[1]!, ROW1 - 70]]} label="q[0] = 'x'" size="xs" tone="warning" duration={1.2} delay={0.8} absorb />}
      <Label x={BX[1]!} y={ROW1 + 100} size="sm" tone="danger" show={s === 5} delay={2}>
        d's data silently corrupted
      </Label>

      {/* null and segfault */}
      <Box x={VAR_X} y={ROW1} w={140} h={60} tag="pointer" label="r = NULL" labelSize="sm" mono tone="ink" fill="surface" show={s === 6} />
      <Box x={BX[1]!} y={ROW1} w={200} h={80} label="address 0" sub="nothing here" labelSize="sm" tone="faint" fill="none" dashed show={s === 6} />
      <Arrow from={[VAR_X + 70, ROW1]} to={[BX[1]! - 102, ROW1]} tone="ink" dashed show={s === 6} />
      {s === 6 && <Travel key="null" path={[[VAR_X + 70, ROW1 - 40], [BX[1]!, ROW1 - 60]]} label="r[0] = 'x'" size="xs" tone="warning" duration={1} delay={0.6} absorb />}
      <Box x={665} y={480} w={560} h={100} label="Segmentation fault" sub="the OS stops the process at once" tone="danger" fill="soft" show={s === 6} delay={1.7} />

      <Table
        x={60}
        y={170}
        columns={['bug', 'what it is', 'usual fix']}
        colW={[170, 380, 330]}
        rowH={66}
        rows={[
          ['leak', 'needed? no. freed? no.', 'free it; drop refs'],
          ['dangling', 'points at freed memory', 'set to NULL on free'],
          ['null', 'points at nothing', 'check before use'],
          ['segfault', 'touched forbidden memory', 'fix the bad pointer'],
        ]}
        show={s === 7}
      />
      <Label x={500} y={540} size="sm" tone="muted" wrap={820} show={s === 7} delay={0.8}>
        Dangling bugs are the worst: wrong results now, a crash somewhere else later.
      </Label>

      <Label x={500} y={380} size="md" wrap={820} show={s === 8} delay={0.2}>
        Leak: memory never freed after it stops being needed. Dangling: points at freed memory, unpredictable. Null: points at nothing, fails at once. Segfault: the OS stops a forbidden memory access.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Lost and stale pointers',
  steps: [
    { caption: 'A **pointer** is a variable that holds the address of a block of memory, usually on the heap. `malloc` hands out a block, and `p` points at it.', duration: 9500 },
    { caption: 'Now `p` is overwritten with a second block\'s address. Block 1 is still taken, but no variable knows where it is, so it can never be freed. That is a **memory leak**: memory no longer needed, never given back.', duration: 13000 },
    { caption: 'One leak is small. The same mistake inside a loop or a request handler leaks on every pass, and memory use climbs until the program slows down or runs out. Long-running servers suffer most.', duration: 11500 },
    { caption: 'Garbage-collected languages leak too. Python frees only objects nothing refers to. A list you keep appending to, but never trim, is still referenced, so every item stays forever.', duration: 11500 },
    { caption: '`q` gets a block, then `free(q)` gives it back. But `q` still holds the old address. A pointer to memory that was already freed is a **dangling pointer**.', duration: 11000 },
    {
      caption: 'The freed block is handed out again, this time to `d`. Writing through the stale `q` lands in **d\'s data** and silently corrupts it. It might also read garbage, or crash: the result is **unpredictable**.',
      duration: 14000,
      checkpoint: {
        prompt: 'q points at a block that was freed and then handed to d. What does q[0] = \'x\' do?',
        options: ['Nothing, because q was freed', 'It writes into d\'s data, silently corrupting it', 'It always crashes immediately'],
        answer: 1,
        explanation: 'free does not change q; it still holds the old address. That memory now belongs to d, so the write corrupts d. Nothing reports the bug at the moment it happens, which is what makes dangling pointers dangerous.',
      },
    },
    { caption: 'A **null pointer** points at nothing on purpose (`NULL`, address 0). Using it is a bug too, but a predictable one: the OS stops the process at once. That is a **segmentation fault**, the crash for touching memory a process may not use.', duration: 14000 },
    { caption: 'The four side by side. Setting a pointer to `NULL` right after freeing it turns an unpredictable dangling bug into a predictable null crash.', duration: 10000 },
    { caption: 'The interview answer: a leak is memory never freed after it stops being needed. A dangling pointer points at freed memory and behaves unpredictably; a null pointer points at nothing and fails at once. A segfault is the OS stopping a forbidden memory access.', duration: 13000 },
  ],
  Scene,
});
