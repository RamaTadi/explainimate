'use client';
import { Box, Label, Meter, SceneTitle, Travel, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   registers accent · cache info · RAM success · disk ink
 *   the CPU's request (in flight) warning · a miss danger · the value coming back warning
 */

const CX = 320;
const LEVELS: { key: string; label: string; sub: string; w: number; tone: Tone; speed: number; time: string }[] = [
  { key: 'reg', label: 'registers', sub: 'in the CPU · a few values', w: 300, tone: 'accent', speed: 0.04, time: '1 second' },
  { key: 'cache', label: 'cache', sub: 'on the CPU chip · megabytes', w: 400, tone: 'info', speed: 0.1, time: 'a few seconds' },
  { key: 'ram', label: 'RAM (main memory)', sub: 'gigabytes', w: 500, tone: 'success', speed: 0.46, time: 'about 5 minutes' },
  { key: 'disk', label: 'disk / SSD (storage)', sub: 'terabytes', w: 600, tone: 'ink', speed: 1, time: 'about 4 days' },
];
const ROW_Y = [235, 350, 465, 580];
const H = 96;
const SIDE = (i: number) => CX + LEVELS[i]!.w / 2 + 26;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const diagram = s <= 7;
  // where the request is told "miss" on step 4
  const missed = s === 4 ? [0, 1, 2] : [];

  return (
    <>
      <SceneTitle sub="small and fast at the top, huge and slow at the bottom">The memory hierarchy</SceneTitle>

      {LEVELS.map((l, i) => (
        <Box
          key={l.key}
          x={CX}
          y={ROW_Y[i]!}
          w={l.w}
          h={H}
          label={l.label}
          sub={l.sub}
          tone={l.tone}
          fill="soft"
          show={diagram}
          delay={s === 0 ? i * 0.25 : 0}
          opacity={s === 3 && i === 3 ? 1 : s === 3 ? 0.55 : 1}
          glow={(s === 6 && i === 1) || (s === 5 && i === 0)}
          glowTone={l.tone}
        />
      ))}
      <Label x={CX} y={665} size="xs" tone="faint" show={s === 1} delay={0.4}>
        down: bigger, cheaper, slower
      </Label>

      {/* step 1: the trade-off arrows as text on the right */}
      <Label x={780} y={ROW_Y[0]!} size="sm" tone="accent" wrap={320} show={s === 1} delay={0.4}>
        fastest, tiny, most expensive per byte
      </Label>
      <Label x={780} y={ROW_Y[3]!} size="sm" tone="muted" wrap={320} show={s === 1} delay={0.9}>
        slowest, huge, cheapest per byte
      </Label>

      {/* step 2: speed, on a human scale */}
      <Label x={810} y={168} size="xs" tone="faint" wrap={300} show={s === 2}>
        if a register read took 1 second (illustrative, log scale)
      </Label>
      {LEVELS.map((l, i) => (
        <Meter key={`m${l.key}`} x={660} y={ROW_Y[i]! + 6} w={300} h={18} value={l.speed} tone={l.tone} valueLabel={l.time} duration={0.5 + i * 0.4} delay={0.3 + i * 0.3} show={s === 2} />
      ))}

      {/* step 3: volatile vs not */}
      <Box x={810} y={ROW_Y[1]!} w={300} h={310} label="volatile" sub="forgets everything at power-off" tone="danger" fill="none" dashed show={s === 3} />
      <Box x={810} y={ROW_Y[3]!} w={300} h={96} label="non-volatile" sub="keeps files without power" tone="success" fill="none" dashed show={s === 3} delay={0.5} />

      {/* step 4: the request goes down, missing at each level */}
      {s === 4 && (
        <Travel key="req" path={[[SIDE(0), 160], [SIDE(0), ROW_Y[0]!], [SIDE(1), ROW_Y[1]!], [SIDE(2), ROW_Y[2]!], [SIDE(3), ROW_Y[3]!]]} label="need x" size="xs" tone="warning" duration={2.4} delay={0.3} />
      )}
      {missed.map((i) => (
        <Label key={`miss${i}`} x={SIDE(i) + 120} y={ROW_Y[i]!} size="sm" tone="danger" show={s === 4} delay={0.8 + i * 0.55}>
          miss
        </Label>
      ))}
      <Label x={SIDE(3) + 160} y={ROW_Y[3]!} size="sm" tone="success" show={s === 4} delay={2.7}>
        found
      </Label>

      {/* step 5: the value is copied up, a copy left at each level */}
      {s === 5 && <Travel key="up" path={[[SIDE(3), ROW_Y[3]!], [SIDE(2), ROW_Y[2]!], [SIDE(1), ROW_Y[1]!], [SIDE(0), ROW_Y[0]!]]} label="x = 42" size="xs" tone="warning" glow duration={2.2} delay={0.3} />}
      {[0, 1, 2].map((i) => (
        <Box key={`copy${i}`} x={SIDE(i) + 100} y={ROW_Y[i]!} w={110} h={40} label="x = 42" labelSize="xs" mono tone="warning" fill="surface" show={s >= 5 && s <= 6} delay={s === 5 ? 2.4 - i * 0.6 : 0} />
      ))}

      {/* step 6: second read hits the cache */}
      {s === 6 && <Travel key="again" path={[[SIDE(0), 160], [SIDE(0), ROW_Y[0]!], [SIDE(1), ROW_Y[1]!]]} label="need x again" size="xs" tone="warning" absorb duration={1.2} delay={0.3} />}
      <Label x={SIDE(1) + 230} y={ROW_Y[1]!} size="md" tone="success" show={s === 6} delay={1.6}>
        hit!
      </Label>
      <Label x={SIDE(1) + 230} y={ROW_Y[1]! + 40} size="xs" tone="faint" show={s === 6} delay={1.8}>
        disk not touched
      </Label>

      {/* step 7: why the cache is fast */}
      <Box x={810} y={ROW_Y[1]! + 60} w={320} h={230} tone="info" fill="soft" show={s === 7} delay={0.2}>
        <Label x={0} y={-70} size="sm" weight={650} tone="info">why cache is fast</Label>
        <Label x={0} y={-20} size="sm" tone="muted">on the CPU chip, close by</Label>
        <Label x={0} y={25} size="sm" tone="muted">small, so quick to search</Label>
        <Label x={0} y={70} size="sm" tone="muted">faster, costlier cells</Label>
      </Box>

      <Label x={500} y={380} size="md" wrap={820} show={s === 8} delay={0.2}>
        Registers, cache, RAM, disk: each level down is bigger and cheaper but much slower, and only disk survives power-off. On a miss, data is copied up so the next use is fast.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'The memory pyramid',
  steps: [
    { caption: 'The CPU, the chip that runs instructions, needs data to work on. That data can live in four kinds of memory, stacked like a pyramid: **registers**, **cache**, **RAM** and **disk**.', duration: 11000 },
    { caption: 'At the top, registers sit inside the CPU and hold only a few values. Each level down is **bigger and cheaper**, until the disk, which holds terabytes. But there is a catch.', duration: 10500 },
    { caption: 'Each level down is also **much slower**. If a register read took 1 second, a cache read would take a few seconds, RAM about five minutes and an SSD about four days. (Illustrative ratios.)', duration: 12500 },
    { caption: 'There is a second split. Registers, cache and RAM are **volatile**: they forget everything at power-off. Only the disk keeps files. That is the difference between RAM and storage.', duration: 11500 },
    { caption: 'Now a read. The CPU needs the value `x`. It looks in the fastest level first: not in the registers, a **miss**. Not in the cache, a miss. Not in RAM. Finally it is found on disk. Slow!', duration: 12500 },
    { caption: 'On the way back up, a **copy** of `x` is left in RAM, in the cache and in a register. The CPU now has the value it needs.', duration: 10000 },
    {
      caption: 'A moment later the CPU needs `x` again. This time the cache has it: a **hit**. The slow trip to RAM and disk is skipped entirely.',
      duration: 10000,
      checkpoint: {
        prompt: 'The CPU needs x again a moment later. Where is it most likely found?',
        options: ['On the disk again', 'In the cache, from the copy just made', 'Nowhere: it was used up'],
        answer: 1,
        explanation: 'Reading x left copies in the faster levels. Reuse finds it there, so the slow levels are not touched.',
      },
    },
    { caption: 'Why is cache faster than RAM? It sits on the CPU chip, close to where work happens. It is small, so finding a value is quick. And it uses faster, costlier memory cells, which is why it stays small.', duration: 12000 },
    { caption: 'The interview answer: registers, cache, RAM, disk. Each level down is bigger and cheaper but much slower, and only disk survives power-off. Misses copy data upward so the next use is fast.', duration: 11000 },
  ],
  Scene,
});
