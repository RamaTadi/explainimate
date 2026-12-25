'use client';
import { Box, Cells, Label, SceneTitle, Travel, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   P0 info · P1 accent · P2 warning (units each process holds)
 *   free units success · unsafe / refused danger · units in flight warning
 * 12 units of one resource; all numbers are illustrative (a textbook example).
 */

const PROCS = [
  { id: 'P0', max: 10, tone: 'info' as Tone, y: 250 },
  { id: 'P1', max: 4, tone: 'accent' as Tone, y: 345 },
  { id: 'P2', max: 9, tone: 'warning' as Tone, y: 440 },
];
const TOTAL = 12;
const CX = 250; // left edge of every unit row
const CELL = 42;
const GAP = 5;

type State = { hold: [number, number, number]; done: string[] };
const STATES: Record<number, State> = {
  0: { hold: [5, 2, 2], done: [] },
  2: { hold: [5, 2, 2], done: ['P1'] },
  3: { hold: [5, 2, 2], done: ['P1', 'P0'] },
  4: { hold: [5, 2, 2], done: ['P1', 'P0', 'P2'] },
  5: { hold: [5, 2, 2], done: [] },
  6: { hold: [5, 2, 3], done: [] },
  7: { hold: [5, 2, 3], done: ['P1'] },
  9: { hold: [5, 2, 2], done: [] },
};
const FREE: Record<number, number> = { 0: 3, 2: 5, 3: 10, 4: 12, 5: 3, 6: 2, 7: 4, 9: 3 };
const SEQ: Record<number, string> = { 2: 'P1', 3: 'P1, P0', 4: 'P1, P0, P2' };

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const st = c.pick(STATES);
  const free = c.pick(FREE);
  const rows = s <= 9;
  const pretend = s >= 6 && s <= 8;
  const stuck = s === 8;

  // the process that finishes in this step sends its units back to the pool
  const finishing = s === 2 ? 1 : s === 3 ? 0 : s === 4 ? 2 : s === 7 ? 1 : -1;
  const back = finishing >= 0 ? PROCS[finishing]!.max : 0;

  return (
    <>
      <SceneTitle sub="grant only if every process can still finish">Deadlock avoidance</SceneTitle>

      {PROCS.map((p, i) => {
        const done = st.done.includes(p.id);
        const hold = st.hold[i]!;
        const need = p.max - hold;
        const hl: Record<number, Tone> = {};
        for (let k = 0; k < hold; k++) hl[k] = p.tone;
        return (
          <g key={p.id}>
            <Label x={CX - 30} y={p.y} size="md" mono anchor="end" tone={done ? 'faint' : 'ink'} show={rows}>
              {p.id}
            </Label>
            <Cells x={CX} y={p.y} cell={CELL} gap={GAP} values={Array(p.max).fill('')} highlight={done ? {} : hl} dim={done ? [...Array(p.max).keys()] : []} indices={false} show={rows} />
            <Label x={CX + p.max * (CELL + GAP) + 16} y={p.y} size="sm" anchor="start" tone={done ? 'success' : stuck && i !== 1 ? 'danger' : s === 5 && i === 2 ? 'warning' : 'muted'} show={rows}>
              {done ? 'finished' : s === 5 && i === 2 ? 'asks for 1 more' : `holds ${hold} · needs ${need}`}
            </Label>
          </g>
        );
      })}
      <Label x={CX} y={192} size="xs" tone="faint" anchor="start" show={rows}>
        each row = the process&apos;s declared maximum; filled = units it holds now
      </Label>

      {/* the free pool */}
      <Label x={CX - 30} y={570} size="md" anchor="end" tone="success" show={rows}>
        free
      </Label>
      <Cells x={CX} y={570} cell={CELL} gap={GAP} values={Array(TOTAL).fill('')} highlight={Object.fromEntries([...Array(free).keys()].map((k) => [k, 'success' as Tone]))} indices={false} show={rows} />
      <Label x={CX + TOTAL * (CELL + GAP) + 16} y={570} size="md" anchor="start" tone="success" show={rows}>
        {`${free} of ${TOTAL}`}
      </Label>
      {finishing >= 0 && (
        <Travel key={`back-${s}`} path={[[CX + 120, PROCS[finishing]!.y + 30], [CX + 120, 540]]} label={`+${back}`} tone="warning" size="sm" absorb delay={0.6} duration={1} />
      )}

      {/* safe sequence so far */}
      <Label x={500} y={650} size="md" tone="success" show={s >= 2 && s <= 4} delay={1.2}>
        {`safe sequence: ${SEQ[s] ?? ''}${s === 4 ? '  → the state is SAFE' : ''}`}
      </Label>
      <Label x={500} y={650} size="md" tone="ink" show={s === 1} delay={0.4}>
        Safe = some order lets every process finish
      </Label>

      {/* P2's request */}
      <Label x={500} y={650} size="sm" tone="muted" wrap={860} show={s === 5} delay={0.8}>
        3 units are free, so it could be granted. Is it safe?
      </Label>
      <Box x={CX + 2 * (CELL + GAP) + CELL / 2} y={440} w={CELL + 8} h={CELL + 8} tone="warning" fill="none" dashed show={pretend} />
      <Label x={500} y={650} size="sm" tone="muted" wrap={860} show={s === 6} delay={0.4}>
        Pretend to grant it, then search for a safe order again
      </Label>
      <Label x={500} y={650} size="md" tone="danger" wrap={860} show={stuck} delay={0.6}>
        4 free, P0 needs 5, P2 needs 6: nobody can finish → UNSAFE
      </Label>
      <Label x={500} y={650} size="md" tone="danger" wrap={860} show={s === 9} delay={0.3}>
        Request refused: P2 waits, the state stays safe
      </Label>

      {/* prevention vs avoidance */}
      <Box x={270} y={380} w={400} h={300} tone="muted" fill="surface" show={s === 10} />
      <Label x={270} y={270} size="md" show={s === 10}>Prevention</Label>
      <Label x={270} y={400} size="sm" tone="muted" wrap={340} show={s === 10} delay={0.3}>
        Rules in the code, e.g. one lock order. A deadlock condition can never hold. No advance info, no runtime check.
      </Label>
      <Box x={730} y={380} w={400} h={300} tone="success" fill="soft" show={s === 10} delay={0.4} />
      <Label x={730} y={270} size="md" tone="success" show={s === 10} delay={0.4}>Avoidance</Label>
      <Label x={730} y={400} size="sm" tone="muted" wrap={340} show={s === 10} delay={0.7}>
        Each process declares its maximum. Every request is checked; grant only if still safe.
      </Label>

      <Label x={500} y={380} size="md" wrap={840} show={s === 11} delay={0.2}>
        A safe state: some order lets every process get its maximum and finish. Avoidance grants a request only if the state stays safe.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Is this grant safe?',
  steps: [
    { caption: 'One resource with **12 identical units** (numbers illustrative). Each process has declared its **maximum need** up front. P0 holds 5 of its 10, P1 holds 2 of 4, P2 holds 2 of 9. That leaves **3 free**.', duration: 13000 },
    { caption: 'A state is **safe** if there is some order of the processes in which each can get the rest of its maximum, finish, and give back everything it holds. Let us look for one.', duration: 10500 },
    { caption: 'P1 needs only 2 more, and 3 are free. Give them, P1 finishes and returns all **4** units: now 5 are free.', duration: 9500 },
    { caption: 'P0 needs 5, and 5 are free. P0 finishes and returns its 10: now 10 are free.', duration: 8000 },
    { caption: 'P2 needs 7 of the 10 free, so it finishes too. The order **P1, P0, P2** is a **safe sequence**, so the starting state was safe.', duration: 10000 },
    { caption: 'Back to the start. Now P2 asks for **one more** unit. Three are free, so the system *could* hand it over. **Avoidance** asks a different question first: would the result still be safe?', duration: 12000 },
    { caption: 'Pretend to grant it: P2 now holds 3 and needs 6, and only **2** are free. Search for a safe order again.', duration: 9000 },
    { caption: 'P1 needs 2, and 2 are free, so P1 can still finish and return 4 units. Now 4 are free.', duration: 8500 },
    {
      caption: 'Now P0 needs 5 and P2 needs 6, with only 4 free. **Nobody can finish**. The pretend state is **unsafe**: no safe sequence exists.',
      duration: 11000,
      checkpoint: {
        prompt: '4 units are free. P0 still needs 5, P2 still needs 6. Is the pretend state safe?',
        options: ['Safe: P0 can go next', 'Unsafe: no process can finish', 'Safe, because it is not a deadlock yet'],
        answer: 1,
        explanation: 'Neither remaining process can get its full need from 4 free units, so no safe order exists. Unsafe does not mean deadlocked yet, but it could become one.',
      },
    },
    { caption: 'So the request is **refused**: P2 waits until others release units, and the system stays safe. An unsafe state is not yet a deadlock, but avoidance never steps into one.', duration: 11000 },
    { caption: '**Prevention** writes rules into the code, such as a global lock order, so a deadlock condition can never hold. **Avoidance** checks each request at runtime, which needs every maximum declared up front.', duration: 12000 },
    { caption: 'The interview answer: a **safe state** is one where some order lets every process get its maximum and finish. Avoidance grants a request only if the state stays safe; the banker\'s algorithm is that check.', duration: 11000 },
  ],
  Scene,
});
