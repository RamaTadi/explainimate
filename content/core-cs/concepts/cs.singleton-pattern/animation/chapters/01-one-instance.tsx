'use client';
import { Arrow, Box, CodeBlock, Label, SceneTitle, Travel, defineChapter, useLessonClock, type Point } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   thread T1 info · thread T2 accent · the lock warning
 *   the one shared object success · an accidental second object danger
 */

const NAIVE = `_instance = None

def get_config():
    global _instance
    if _instance is None:
        _instance = Config()
    return _instance`;

const SAFE = `_instance = None
_lock = threading.Lock()

def get_config():
    global _instance
    if _instance is None:
        with _lock:
            if _instance is None:
                _instance = Config()
    return _instance`;

const T1: Point = [650, 210];
const T2: Point = [880, 210];
const LOCK: Point = [765, 370];
const OBJ_A: Point = [650, 580];
const OBJ_B: Point = [880, 580];

const SUB1: Record<number, string> = { 0: 'idle', 1: 'saw None', 2: 'paused', 3: 'made A', 4: 'holds lock', 5: 'done', 6: 'fast path' };
const SUB2: Record<number, string> = { 0: 'idle', 2: 'saw None too', 3: 'made B', 4: 'waits', 5: 'sees A', 6: 'fast path' };

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const safe = s >= 4;
  const two = s === 3;
  const a: Point = s >= 5 ? [765, 600] : OBJ_A;

  return (
    <>
      <SceneTitle sub="one shared object, even when threads race">Singleton</SceneTitle>

      <CodeBlock
        x={30}
        y={140}
        w={520}
        lineH={safe ? 40 : 46}
        size="xs"
        code={safe ? SAFE : NAIVE}
        highlight={c.pick<number[]>({ 0: [3], 1: [5], 2: [5], 3: [6], 4: [7, 8, 9], 5: [8], 6: [6], 7: [] })}
        highlightTone={two ? 'danger' : s >= 4 && s <= 5 ? 'warning' : 'accent'}
      />

      <Box x={T1[0]} y={T1[1]} w={190} h={84} label="T1" sub={c.pick(SUB1)} tone="info" fill="soft" opacity={s === 2 ? 0.5 : 1} glow={s === 1 || s === 4} glowTone="info" />
      <Box x={T2[0]} y={T2[1]} w={190} h={84} label="T2" sub={c.pick(SUB2)} tone="accent" fill="soft" glow={s === 2 || s === 5} glowTone="accent" />

      <Box show={safe} x={LOCK[0]} y={LOCK[1]} w={260} h={64} label={c.pick({ 4: 'lock: held by T1', 5: 'lock: held by T2', 6: 'lock: not needed', 7: 'lock' })} labelSize="sm" mono tone="warning" fill="soft" opacity={s >= 6 ? 0.4 : 1} />
      <Label show={s === 4} x={765} y={430} size="xs" tone="faint">
        T2 must wait here
      </Label>

      <Label show={s >= 3 && s <= 4} x={765} y={500} size="xs" tone="faint">
        Config objects in memory
      </Label>
      <Box show={s >= 3} x={a[0]} y={a[1]} w={190} h={80} label="Config A" tone={two ? 'danger' : 'success'} fill="soft" glow={s === 5} glowTone="success" delay={s === 3 ? 0.9 : 0} />
      <Box show={two} x={OBJ_B[0]} y={OBJ_B[1]} w={190} h={80} label="Config B" tone="danger" fill="soft" glow delay={1.2} glowTone="danger" />

      {s === 3 && <Travel key="n1" path={[[T1[0], T1[1] + 42], [OBJ_A[0], OBJ_A[1] - 40]]} label="Config()" size="xs" tone="info" absorb duration={0.9} />}
      {s === 3 && <Travel key="n2" path={[[T2[0], T2[1] + 42], [OBJ_B[0], OBJ_B[1] - 40]]} label="Config()" size="xs" tone="accent" absorb duration={0.9} delay={0.3} />}
      {s === 4 && <Travel key="l1" path={[[T1[0], T1[1] + 42], [T1[0], LOCK[1]], [LOCK[0] - 130, LOCK[1]]]} label="acquire" size="xs" tone="info" absorb duration={0.9} />}
      {s === 4 && <Travel key="m1" path={[[LOCK[0] - 130, LOCK[1] + 20], [OBJ_A[0], LOCK[1] + 20], [OBJ_A[0], OBJ_A[1] - 40]]} label="Config()" size="xs" tone="info" absorb duration={0.9} delay={1} />}
      {s === 5 && <Travel key="l2" path={[[T2[0], T2[1] + 42], [T2[0], LOCK[1]], [LOCK[0] + 130, LOCK[1]]]} label="acquire" size="xs" tone="accent" absorb duration={0.9} />}

      <Arrow show={s >= 5} from={[570, T1[1] + 42]} to={[675, 560]} tone="info" dashed delay={s === 5 ? 0.6 : 0} />
      <Arrow show={s >= 5} from={[960, T2[1] + 42]} to={[855, 560]} tone="accent" dashed delay={s === 5 ? 1.2 : 0} />

      <Label show={two} x={620} y={690} size="sm" tone="danger" delay={1.4}>
        two "single" objects: settings can disagree
      </Label>
      <Label show={s === 5} x={620} y={690} size="sm" tone="success" delay={1.4}>
        both threads share Config A
      </Label>
      <Label show={s === 6} x={620} y={690} size="sm" tone="muted">
        object exists: the outer check skips the lock
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Exactly one instance',
  steps: [
    { caption: 'A **singleton** is a class that has exactly one object, shared by the whole program, like the app\'s settings. `get_config()` builds the object the first time and returns that same object after.', duration: 11000 },
    { caption: 'Thread T1 calls `get_config()`. It checks `_instance is None`: true, nothing exists yet. So it is about to build one.', duration: 8000 },
    { caption: 'Before T1 can store the object, the operating system pauses T1 and runs T2. T2 checks the same line, and `_instance` is **still None**. This is a race condition: the check and the store are separate steps.', duration: 12000 },
    {
      caption: 'Both threads go on to build a Config. Now there are **two** objects, and each thread keeps its own. The "single" instance is not single, and changes made through one are invisible through the other.',
      duration: 12000,
      checkpoint: {
        prompt: 'T1 and T2 both saw _instance is None before either stored an object. How many Config objects get built?',
        options: ['One: the second thread reuses it', 'Two: each thread builds its own', 'None: Python raises an error'],
        answer: 1,
        explanation: 'Both passed the check, so both run Config(). The later store overwrites the first, but each thread already holds a different object.',
      },
    },
    { caption: 'The fix wraps creation in a **lock** (a mutex: only one thread may hold it). T1 acquires it, checks again, and builds Config A. T2 reaches the lock and must wait.', duration: 11000 },
    { caption: 'T1 releases the lock. T2 acquires it and runs the **second check** inside: now `_instance` is Config A, so T2 skips creation and returns A. Exactly one object, shared by both.', duration: 12000 },
    { caption: 'Every later call hits the outer check, sees the object and returns at once, without touching the lock. Checking once outside and once inside the lock is called **double-checked locking**.', duration: 11000 },
    { caption: 'Interview answer: a singleton guarantees one shared instance; make creation thread safe with a lock and a re-check inside it. Use it sparingly: it is global state that hides dependencies and makes tests harder. In Python a module-level object is often enough, since a module runs only once.', duration: 14000 },
  ],
  Scene,
});
