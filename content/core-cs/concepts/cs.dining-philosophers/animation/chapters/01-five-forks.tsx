'use client';
import { Box, CodeBlock, Label, SceneTitle, defineChapter, useLessonClock, type Point, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   philosophers (threads) ink · forks (locks) muted, held forks info
 *   the deadlock cycle danger · a philosopher eating success · the fix's changed line success
 * Philosopher i uses fork i and fork (i + 1) % 5; fork i lies between philosophers i - 1 and i.
 */

const NAIVE = `def philosopher(i):
    left, right = i, (i + 1) % 5
    while True:
        think()
        with fork[left]:
            with fork[right]:
                eat()`;

const ORDERED = `def philosopher(i):
    left, right = i, (i + 1) % 5
    first = min(left, right)
    second = max(left, right)
    while True:
        think()
        with fork[first]:
            with fork[second]:
                eat()`;

const C: Point = [275, 445];
const R_P = 200;
const R_F = 118;
const rad = (deg: number) => (deg * Math.PI) / 180;
const at = (r: number, deg: number): Point => [C[0] + r * Math.cos(rad(deg)), C[1] + r * Math.sin(rad(deg))];
const PHIL = [0, 1, 2, 3, 4].map((i) => at(R_P, -90 + 72 * i));
const FORK = [0, 1, 2, 3, 4].map((i) => at(R_F, -90 + 72 * i - 36));
const lerp = (a: Point, b: Point, f: number): Point => [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f];

// fork → philosopher holding it, by step
const HOLD: Record<number, Record<number, number>> = {
  0: {},
  2: { 0: 0, 1: 1, 2: 2, 3: 3, 4: 4 },
  4: {},
  5: { 0: 0, 1: 1, 2: 2, 3: 3 },
  6: { 0: 0, 1: 1, 2: 2, 3: 3, 4: 3 },
  7: {},
};

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const table = s <= 6;
  const hold = c.pick(HOLD);
  const deadlock = s === 3;
  const ordered = s >= 4;

  const philTone = (i: number): Tone => {
    if (deadlock) return 'danger';
    if (s === 6 && i === 3) return 'success';
    if (s >= 5 && s <= 6 && i === 4) return 'muted';
    return 'ink';
  };

  return (
    <>
      <SceneTitle sub="five threads, five shared locks">Dining philosophers</SceneTitle>

      {/* the table */}
      <Box x={C[0]} y={C[1]} w={150} h={150} radius={75} tone="muted" fill="none" dashed show={table} />
      {PHIL.map((p, i) => (
        <Box key={`p${i}`} x={p[0]} y={p[1]} w={92} h={92} radius={46} label={`P${i}`} mono tone={philTone(i)} fill={philTone(i) === 'ink' ? 'surface' : 'soft'} glow={s === 6 && i === 3} glowTone="success" show={table} />
      ))}
      {FORK.map((f, i) => {
        const owner = hold[i];
        const pos = owner === undefined ? f : lerp(f, PHIL[owner]!, 0.42);
        const held = owner !== undefined;
        return <Box key={`f${i}`} x={pos[0]} y={pos[1]} w={52} h={40} label={`f${i}`} mono labelSize="sm" tone={deadlock ? 'danger' : held ? 'info' : 'muted'} fill={held ? 'soft' : 'surface'} show={table} delay={s === 2 || s === 5 ? 0.3 + i * 0.25 : 0} />;
      })}
      {s === 3 &&
        PHIL.map((p, i) => {
          const want = FORK[(i + 1) % 5]!;
          const mid = lerp(p, want, 0.5);
          return <Label key={`w${i}`} x={mid[0]} y={mid[1]} size="xs" tone="danger" show delay={0.4 + i * 0.2}>?</Label>;
        })}

      {/* the code */}
      <CodeBlock x={535} y={160} w={445} lineH={34} size="xs" code={ordered ? ORDERED : NAIVE} highlight={ordered ? [3, 4] : s >= 1 && s <= 3 ? [5, 6] : []} highlightTone={ordered ? 'success' : 'accent'} show={s >= 1 && s <= 6} />

      <Label x={757} y={560} size="sm" tone="muted" wrap={400} show={s === 0} delay={0.5}>
        To eat, a philosopher needs both neighbouring forks.
      </Label>
      <Label x={757} y={560} size="md" tone="danger" wrap={400} show={deadlock} delay={1.6}>
        Every fork held, everyone waits for the next: deadlock
      </Label>
      <Label x={757} y={560} size="sm" tone="success" wrap={400} show={s === 4} delay={0.4}>
        Only P4 changes: forks 4 and 0 → it takes f0 first
      </Label>
      <Label x={757} y={560} size="sm" tone="muted" wrap={400} show={s === 5} delay={1.8}>
        P4 lost the race for f0 and waits holding nothing. f4 stays free.
      </Label>
      <Label x={757} y={560} size="md" tone="success" wrap={400} show={s === 6} delay={0.8}>
        P3 takes f4 and eats. Then the others follow.
      </Label>

      {/* the waiter fix */}
      <Box x={500} y={330} w={720} h={170} tag="fix 2: a waiter" label="semaphore with 4 permits" sub="at most four philosophers reach for forks at once" labelSize="md" tone="success" fill="soft" show={s === 7} />
      <Label x={500} y={500} size="sm" tone="muted" wrap={820} show={s === 7} delay={0.6}>
        Five forks, at most four people reaching: at least one always gets two forks.
      </Label>
      <Label x={500} y={590} size="sm" tone="muted" wrap={820} show={s === 7} delay={1.2}>
        No deadlock is not the same as fair: an unlucky philosopher can still wait a long time.
      </Label>

      <Label x={500} y={380} size="md" wrap={840} show={s === 8} delay={0.2}>
        If everyone takes the left fork first, the waits form a cycle. Take the lower-numbered fork first, or let at most four sit down, and the cycle cannot close.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Five forks, one cycle',
  steps: [
    { caption: 'Five philosophers sit at a round table with **one fork between each pair**: five forks in total. To eat, a philosopher needs **both** neighbouring forks. Philosophers are threads; forks are locks.', duration: 11500 },
    { caption: 'The naive plan: think, pick up your left fork `fork[i]`, then your right fork `fork[(i + 1) % 5]`, eat, put both down.', duration: 8500 },
    { caption: 'Now all five get hungry at the same moment. Each picks up its **left** fork. All five forks are now held.', duration: 9000 },
    {
      caption: 'Each reaches for its right fork, but the neighbour holds it and will not let go. Everyone waits for the next person around the table: a **circular wait**. Nobody ever eats: **deadlock**.',
      duration: 12500,
      checkpoint: {
        prompt: 'Every philosopher holds its left fork and reaches for its right one. What happens?',
        options: ['One of them eats, then the rest follow', 'Everyone waits forever', 'The two oldest share a fork'],
        answer: 1,
        explanation: 'Each right fork is some neighbour\'s left fork, already held. The waits form a cycle around the table, so nobody can proceed.',
      },
    },
    { caption: 'Fix 1: number the forks and always take the **lower-numbered** one first. P0 to P3 already do. Only **P4**, between fork 4 and fork 0, changes: it now reaches for f0 first.', duration: 12000 },
    { caption: 'Replay, everyone hungry at once. P0 and P4 both reach for f0, and P0 wins. **P4 waits holding nothing**, so fork f4 stays on the table.', duration: 11000 },
    { caption: 'P3 holds f3 and picks up the free f4: it **eats**, then puts both down, and its neighbours follow. The wait can never go all the way round.', duration: 10500 },
    { caption: 'Fix 2: a "waiter", a **semaphore** with four permits, lets at most four philosophers reach for forks at once. With five forks, at least one always gets two. Deadlock-free does not mean fair, though.', duration: 12500 },
    { caption: 'The interview answer: with everyone taking the left fork first, the waits form a cycle. Take the lower-numbered fork first, or let at most four sit down, and the cycle cannot close.', duration: 10500 },
  ],
  Scene,
});
