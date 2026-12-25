'use client';
import { Box, Label, SceneTitle, Table, Travel, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   tables ink · Need column (derived) info · Available success
 *   row that fits success · row that does not fit danger · units returned in flight warning
 * Textbook example, numbers illustrative. Every value below was computed with a script.
 */

const P = ['P0', 'P1', 'P2', 'P3', 'P4'];
const ALLOC = ['0 1 0', '2 0 0', '3 0 2', '2 1 1', '0 0 2'];
const MAX = ['7 5 3', '3 2 2', '9 0 2', '2 2 2', '4 3 3'];
const NEED = ['7 4 3', '1 2 2', '6 0 0', '0 1 1', '4 3 1'];

// step → [process index examined, fits?]
const CHECK: Record<number, [number, boolean] | null> = { 0: null, 2: [0, false], 3: [1, true], 4: [3, true], 5: [0, true], 6: [2, true], 7: [4, true], 8: null };
// step → Available after that step
const AVAIL: Record<number, string> = { 0: '3 3 2', 3: '5 3 2', 4: '7 4 3', 5: '7 5 3', 6: '10 5 5', 7: '10 5 7' };
// order in which processes finish
const ORDER = [1, 3, 0, 2, 4];
const DONE_AT: Record<number, number> = { 1: 3, 3: 4, 0: 5, 2: 6, 4: 7 };

const TX = 50;
const TY = 175;
const ROW = 58;
const COLS = [100, 180, 150, 150, 100];
const rowY = (i: number) => TY + ROW * (i + 1) + ROW / 2;
const AV: [number, number] = [870, 300];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const check = c.pick(CHECK);
  const avail = c.pick(AVAIL);
  const table = s <= 8;

  const rows = P.map((p, i) => {
    const doneStep = DONE_AT[i]!;
    const finished = s >= doneStep && s <= 8;
    const rank = ORDER.indexOf(i) + 1;
    return [p, ALLOC[i]!, MAX[i]!, s >= 1 ? NEED[i]! : '', finished ? `✓ ${rank}` : ''];
  });
  const highlightRows: Record<number, Tone> = {};
  if (check) highlightRows[check[0]] = check[1] ? 'success' : 'danger';
  const dimRows = P.map((_, i) => i).filter((i) => s > DONE_AT[i]! && s <= 8);
  const returning = check && check[1] ? check[0] : -1;

  return (
    <>
      <SceneTitle sub="the safe-state check for several resource types">Banker&apos;s algorithm</SceneTitle>

      <Label x={TX} y={TY - 24} size="xs" tone="faint" anchor="start" show={table}>
        each cell lists units of resource types A B C
      </Label>
      <Table x={TX} y={TY} columns={['proc', 'Allocation', 'Max', 'Need', 'done']} rows={rows} colW={COLS} rowH={ROW} highlightRows={highlightRows} highlightCols={s === 1 ? { 3: 'info' } : {}} dimRows={dimRows} show={table} />

      {/* Available */}
      <Box x={AV[0]} y={AV[1]} w={190} h={96} tag="Available" label={avail} mono labelSize="md" tone="success" fill="soft" glow={returning >= 0} glowTone="success" show={table} />
      <Label x={AV[0]} y={AV[1] + 76} size="xs" tone="faint" show={table}>
        total 10 5 7
      </Label>
      {returning >= 0 && (
        <Travel key={`ret-${s}`} path={[[TX + 200, rowY(returning)], [AV[0] - 118, rowY(returning)], [AV[0] - 118, AV[1]], [AV[0] - 96, AV[1]]]} label={`+${ALLOC[returning]}`} tone="warning" size="xs" absorb delay={0.8} duration={1.3} />
      )}

      {/* what each step decides */}
      <Label x={500} y={560} size="sm" tone="info" wrap={880} show={s === 1} delay={0.4}>
        Need = Max − Allocation: what each process may still ask for
      </Label>
      <Label x={500} y={560} size="sm" tone="danger" wrap={880} show={s === 2} delay={0.4}>
        P0 needs 7 4 3, but Available is 3 3 2: does not fit, skip
      </Label>
      <Label x={500} y={560} size="sm" tone="success" wrap={880} show={s === 3} delay={0.4}>
        P1 needs 1 2 2 ≤ 3 3 2: it can finish and return 2 0 0
      </Label>
      <Label x={500} y={560} size="sm" tone="success" wrap={880} show={s === 4} delay={0.4}>
        P0 and P2 still do not fit 5 3 2. P3 needs 0 1 1: fits
      </Label>
      <Label x={500} y={560} size="sm" tone="success" wrap={880} show={s >= 5 && s <= 6} delay={0.4}>
        {s === 5 ? 'P0 needs 7 4 3 ≤ 7 4 3: fits exactly' : 'P2 needs 6 0 0 ≤ 7 5 3: fits'}
      </Label>
      <Label x={500} y={560} size="sm" tone="success" wrap={880} show={s === 7} delay={0.4}>
        P4 needs 4 3 1 ≤ 10 5 5: fits. Available is back to the total.
      </Label>
      <Label x={500} y={630} size="md" tone="success" show={s >= 7 && s <= 8} delay={s === 7 ? 1.8 : 0}>
        safe sequence: P1, P3, P0, P2, P4
      </Label>

      {/* handling a request */}
      {[
        'Request ≤ Need? If not, it is an error.',
        'Request ≤ Available? If not, wait.',
        'Pretend to grant, run the safety check.',
        'Safe → grant. Unsafe → undo and wait.',
      ].map((t, i) => (
        <Box key={t} x={500} y={210 + i * 105} w={760} h={80} label={`${i + 1}. ${t}`} labelSize="sm" tone={i === 3 ? 'success' : 'ink'} fill={i === 3 ? 'soft' : 'surface'} show={s === 9} delay={0.2 + i * 0.5} />
      ))}

      <Label x={500} y={380} size="md" wrap={840} show={s === 10} delay={0.2}>
        Keep Available, Allocation, Max and Need. Repeatedly let a process whose Need fits finish and return its allocation. All finish → safe.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Find a safe order',
  steps: [
    { caption: 'Five processes share three resource types, A, B and C (numbers illustrative). **Allocation** is what each holds now; **Max** is the most it declared it could ever need. **Available** is what is free: 3 3 2.', duration: 13000 },
    { caption: 'First derive **Need = Max − Allocation**: what each process may still ask for. P0 holds 0 1 0 of a 7 5 3 maximum, so it may still need 7 4 3.', duration: 11000 },
    { caption: 'The safety check: scan for an unfinished process whose **whole Need row** fits in Available, type by type. P0 needs 7 of A, but only 3 are free. Skip it.', duration: 11000 },
    { caption: 'P1 needs 1 2 2, which fits in 3 3 2. Pretend it gets them, **finishes**, and returns everything it holds. Its Allocation 2 0 0 is added back: Available becomes **5 3 2**.', duration: 12500 },
    {
      caption: 'Scan again from the top. P0 (7 4 3) and P2 (6 0 0) still do not fit in 5 3 2. **P3** needs only 0 1 1, so it finishes and returns 2 1 1: Available becomes **7 4 3**.',
      duration: 13000,
      checkpoint: {
        prompt: 'Available is 5 3 2. Needs left: P0 7 4 3, P2 6 0 0, P3 0 1 1, P4 4 3 1. Which process is picked next?',
        options: ['P0', 'P2', 'P3', 'P4'],
        answer: 2,
        explanation: 'Scanning from the top, P0 needs 7 of A and P2 needs 6 of A, but only 5 are free. P3 is the first row that fits.',
      },
    },
    { caption: 'Now P0 needs 7 4 3 and Available is exactly 7 4 3. It fits, finishes, and returns 0 1 0: Available **7 5 3**.', duration: 9500 },
    { caption: 'P2 needs 6 0 0: fits. It returns 3 0 2: Available **10 5 5**.', duration: 8000 },
    { caption: 'Last, P4 needs 4 3 1: fits, and returns 0 0 2. Available is **10 5 7**, the full total. Everyone finished, so **P1, P3, P0, P2, P4** is a safe sequence: the state is **safe**.', duration: 13000 },
    { caption: 'If the scan ever finds no unfinished process that fits, it stops: the state is **unsafe**. The check never runs real work; it only asks "could everyone still finish?".', duration: 10500 },
    { caption: 'When a process asks for more, the banker checks the request against its Need and Available, **pretends** to grant it, and reruns this safety check. It grants only if the result is safe.', duration: 12000 },
    { caption: 'The interview answer: keep Available, Allocation, Max and Need. Repeatedly let a process whose Need fits finish and return its allocation; if all finish, the state is safe, and a request is granted only if it keeps the state safe.', duration: 12500 },
  ],
  Scene,
});
