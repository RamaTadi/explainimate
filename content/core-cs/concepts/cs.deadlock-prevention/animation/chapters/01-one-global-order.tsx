'use client';
import { Arrow, Box, Cells, CodeBlock, Label, SceneTitle, cellX, defineChapter, useLessonClock, type Point, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   thread T1 info · thread T2 accent · locks ink
 *   the wait cycle danger · the ordered fix success
 * Arrows: solid lock → thread = "held by"; dashed thread → lock = "waits for".
 */

const BAD = `def t1():
    with lock_a:
        with lock_b:
            move(1)

def t2():
    with lock_b:
        with lock_a:
            move(2)`;

const GOOD = `def t1():
    with lock_a:
        with lock_b:
            move(1)

def t2():
    with lock_a:
        with lock_b:
            move(2)`;

const RUNTIME = `def transfer(x, y, amount):
    first, second = sorted([x, y], key=lambda acc: acc.id)
    with first.lock:
        with second.lock:
            x.balance -= amount
            y.balance += amount`;

const T1: Point = [620, 250];
const T2: Point = [620, 490];
const A: Point = [880, 250];
const B: Point = [880, 490];
const TRIM: [number, number] = [70, 72];
const CX = 247; // left edge of the centred order row (4 × 122 + 3 × 6 wide)

const CONDS = [
  { k: 'me', label: 'mutual exclusion', sub: 'a lock must have one owner: keep' },
  { k: 'hw', label: 'hold and wait', sub: 'take all locks at once: holds them too long' },
  { k: 'np', label: 'no preemption', sub: 'snatching a lock mid-update corrupts data' },
  { k: 'cw', label: 'circular wait', sub: 'one global lock order: the practical fix' },
];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const graph = s <= 3 || (s >= 5 && s <= 7);
  const fixed = s >= 5;
  const cycle = s === 3;

  // who holds / waits for what, per step
  const t1HoldsA = s >= 1 && s <= 3 ? true : s === 6;
  const t2HoldsB = s >= 2 && s <= 3;
  const t1WaitsB = s === 3;
  const t2WaitsA = s === 3 || s === 6;
  const t1Done = s === 7;
  const t2HoldsBoth = s === 7;

  const cursor = c.pick<number | undefined>({ 0: undefined, 1: 2, 2: 7, 3: 3, 5: undefined, 6: 7, 7: 8, 8: undefined });
  const t2Tone: Tone = 'accent';

  return (
    <>
      <SceneTitle sub="make the wait cycle impossible">Deadlock prevention</SceneTitle>

      {/* the code: opposite order, then one shared order */}
      <CodeBlock x={50} y={150} w={470} lineH={40} code={fixed ? GOOD : BAD} highlight={fixed ? [7, 8] : s === 0 ? [2, 3, 7, 8] : []} highlightTone={fixed ? 'success' : 'danger'} cursor={cursor} show={graph || s === 4} />

      {/* threads and locks */}
      <Box x={T1[0]} y={T1[1]} w={130} h={70} label="T1" mono tone="info" fill={t1Done ? 'surface' : 'soft'} show={graph} opacity={t1Done ? 0.4 : 1} />
      <Box x={T2[0]} y={T2[1]} w={130} h={70} label="T2" mono tone={t2Tone} fill="soft" show={graph} glow={s === 7} glowTone="success" />
      <Box x={A[0]} y={A[1]} w={150} h={70} tag={fixed ? 'rank 1' : undefined} label="lock A" mono tone={cycle ? 'danger' : 'ink'} show={graph} />
      <Box x={B[0]} y={B[1]} w={150} h={70} tag={fixed ? 'rank 2' : undefined} label="lock B" mono tone={cycle ? 'danger' : 'ink'} show={graph} />
      {t1Done && <Label x={T1[0]} y={T1[1] + 62} size="xs" tone="muted">done, released A and B</Label>}

      {/* held-by (solid) and waits-for (dashed) arrows */}
      <Arrow from={A} to={T1} trim={TRIM} tone={cycle ? 'danger' : 'info'} show={graph && t1HoldsA} draw />
      <Arrow from={B} to={T2} trim={TRIM} tone={cycle ? 'danger' : t2Tone} show={graph && t2HoldsB} draw />
      <Arrow from={T1} to={B} trim={[60, 60]} tone={cycle ? 'danger' : 'info'} dashed show={graph && t1WaitsB} delay={0.3} />
      <Arrow from={T2} to={A} trim={[60, 60]} tone={cycle ? 'danger' : t2Tone} dashed show={graph && t2WaitsA} delay={0.9} />
      <Arrow from={A} to={T2} trim={[60, 60]} tone="success" show={graph && t2HoldsBoth} draw />
      <Arrow from={B} to={T2} trim={TRIM} tone="success" show={graph && t2HoldsBoth} draw delay={0.6} />

      <Label x={750} y={590} size="xs" tone="faint" show={graph}>
        solid: lock held by · dashed: waits for
      </Label>
      <Label x={750} y={650} size="md" tone="danger" show={cycle} delay={1.6}>
        cycle: T1 → B → T2 → A → T1
      </Label>
      <Label x={750} y={650} size="sm" tone="muted" wrap={420} show={s === 6} delay={1}>
        T2 waits for A while holding nothing
      </Label>
      <Label x={750} y={650} size="md" tone="success" show={s === 7} delay={0.8}>
        no cycle: both finish
      </Label>

      {/* the four conditions */}
      {CONDS.map((k, i) => (
        <Box key={k.k} x={760} y={200 + i * 120} w={420} h={96} label={k.label} sub={k.sub} labelSize="sm" tone={i === 3 ? 'success' : 'muted'} fill={i === 3 ? 'soft' : 'surface'} glow={i === 3} glowTone="success" show={s === 4} delay={0.2 + i * 0.4} />
      ))}

      {/* why ordering always works */}
      <Label x={500} y={215} size="sm" tone="muted" show={s === 8}>
        global lock order: rank 1 → 4
      </Label>
      <Cells x={CX} y={380} cell={122} gap={6} values={['A', 'B', 'C', 'D']} indices={false} mono show={s === 8} />
      {[0, 1, 2].map((i) => (
        <Arrow key={`up${i}`} from={[cellX(CX, i, 122, 6), 318]} to={[cellX(CX, i + 1, 122, 6), 318]} bend={-0.35} tone="success" show={s === 8} delay={0.4 + i * 0.3} draw />
      ))}
      <Arrow from={[cellX(CX, 3, 122, 6), 444]} to={[cellX(CX, 0, 122, 6), 444]} bend={-0.2} tone="danger" dashed show={s === 8} delay={1.6} />
      <Label x={500} y={560} size="sm" tone="danger" show={s === 8} delay={1.9}>
        a cycle needs a wait pointing back down: never allowed
      </Label>
      <Label x={500} y={630} size="sm" tone="muted" wrap={820} show={s === 8} delay={2.3}>
        A thread holding a lock only waits for a higher-ranked one.
      </Label>

      {/* runtime-chosen locks */}
      <CodeBlock x={40} y={170} w={920} lineH={44} code={RUNTIME} highlight={[2]} highlightTone="success" show={s === 9} />
      <Label x={500} y={540} size="sm" tone="muted" wrap={860} show={s === 9} delay={0.6}>
        transfer(x, y) and transfer(y, x) now lock the same account first
      </Label>

      <Label x={500} y={380} size="md" wrap={840} show={s === 10} delay={0.2}>
        Prevent deadlock by breaking circular wait: give locks a global order and always acquire them in that order. Waits only point up, so no cycle can form.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'One global lock order',
  steps: [
    { caption: 'Two threads need the same two locks, but take them in **opposite orders**: `t1` takes A then B, `t2` takes B then A. This is the textbook deadlock.', duration: 9000 },
    { caption: 'T1 enters `with lock_a` and now **holds** A. The solid arrow means "lock A is held by T1".', duration: 7000 },
    { caption: 'At the same moment T2 enters `with lock_b` and holds B.', duration: 6000 },
    { caption: 'T1 now asks for B and waits. T2 asks for A and waits. Each waits for a lock the other holds: a **cycle**, so neither ever moves. That is deadlock.', duration: 11000 },
    { caption: 'Deadlock needs four conditions at once. **Prevention** means designing the code so one is always false. The first three are hard to drop with locks, so the practical target is **circular wait**.', duration: 13000 },
    { caption: 'The rule: give every lock a fixed rank, A = 1 and B = 2, and make **every** thread take locks in rank order. Only `t2` changes: it now takes A first, then B.', duration: 10000 },
    { caption: 'Replay. T1 takes A. T2 asks for A first, so it waits, but it **holds nothing** while it waits.', duration: 8500 },
    {
      caption: 'T1 gets B, does its work and releases both. Then T2 gets A and B and finishes. No cycle formed.',
      duration: 9500,
      checkpoint: {
        prompt: 'T1 holds A. T2 is waiting for A and holds nothing. What happens next?',
        options: ['They deadlock again', 'T1 gets B, finishes, then T2 runs', 'T2 takes B first to save time'],
        answer: 1,
        explanation: 'T2 holds no lock T1 needs, so T1 gets B, finishes and releases A and B. Then T2 proceeds.',
      },
    },
    { caption: 'Why it always works: a thread holding locks only ever waits for a **higher-ranked** lock. Every wait arrow points up the order, and a cycle would need one pointing back down.', duration: 12000 },
    { caption: 'When locks are picked at runtime, like two accounts in `transfer(x, y)`, sort them by a stable key such as the account id. Then `transfer(x, y)` and `transfer(y, x)` lock in the same order.', duration: 12000 },
    { caption: 'The interview answer: break **circular wait** with a global lock order, and acquire locks in that order everywhere. Then no wait cycle, and so no deadlock, can form.', duration: 10000 },
  ],
  Scene,
});
