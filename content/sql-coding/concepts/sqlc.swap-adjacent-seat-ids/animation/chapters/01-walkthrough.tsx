'use client';
import { CodeBlock, Label, SceneTitle, Table, Travel, defineChapter, useLessonClock, type Point, type Tone } from '@/lesson';

// Roles: info = even ids (move back), warning = odd ids (move forward), success = the last seat (stays), danger = a seat that does not exist.
const QUERY = `SELECT CASE
    WHEN id % 2 = 0 THEN id - 1
    WHEN id = (SELECT MAX(id) FROM seats) THEN id
    ELSE id + 1
  END AS id, student
FROM seats
ORDER BY id;`;

type Kind = 'even' | 'last' | 'odd';
const SEATS: readonly { id: number; name: string; kind: Kind; to: number }[] = [
  { id: 1, name: 'Ana', kind: 'odd', to: 2 },
  { id: 2, name: 'Ben', kind: 'even', to: 1 },
  { id: 3, name: 'Cara', kind: 'odd', to: 4 },
  { id: 4, name: 'Dev', kind: 'even', to: 3 },
  { id: 5, name: 'Eli', kind: 'last', to: 5 },
];
const STEP_OF: Record<Kind, number> = { even: 2, last: 3, odd: 4 };
const TONE: Record<Kind, Tone> = { even: 'info', last: 'success', odd: 'warning' };
const RULE: Record<Kind, string> = { even: 'id - 1', last: 'id', odd: 'id + 1' };

const TY = 392;
const RH = 52;
const rowY = (i: number) => TY + RH * (i + 1) + RH / 2;
const X = 50;
const NEW_X = X + 80 + 130 + 14;
const RX = 690;
const RULE_PATHS: Point[][] = SEATS.map((_, i) => [[X + 24, rowY(i)], [NEW_X + 14, rowY(i)]]);
const MOVE_PATHS: Point[][] = SEATS.map((seat, i) => [[NEW_X + 60, rowY(i)], [RX + 120, rowY(seat.to - 1)]]);

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const trap = s === 5;
  const sorted = [...SEATS].sort((a, b) => a.to - b.to);
  const tint: Record<number, Tone> = {};
  SEATS.forEach((seat, i) => {
    if (s === STEP_OF[seat.kind] || s === 6) tint[i] = TONE[seat.kind];
  });
  if (trap) tint[4] = 'danger';

  return (
    <>
      <SceneTitle>Swap every pair of seats</SceneTitle>
      <CodeBlock x={40} y={92} w={790} lineH={32} lang="sql" code={QUERY} focus highlight={c.pick<number[]>({ 0: [], 1: [1, 5], 2: [2], 3: [3], 4: [4], 5: [3], 6: [7] })} highlightTone={trap ? 'danger' : 'accent'} />

      <Table
        label="seats"
        columns={c.at(1) ? ['id', 'student', 'new id'] : ['id', 'student']}
        rows={SEATS.map((r) => (c.at(1) ? [r.id, r.name, ''] : [r.id, r.name]))}
        x={X}
        y={TY}
        rowH={RH}
        colW={[80, 130, 110]}
        highlightRows={tint}
      />
      {SEATS.map((seat, i) => {
        const at = STEP_OF[seat.kind];
        const wrong = trap && seat.kind === 'last';
        return (
          <Label key={`${seat.id}${wrong}`} x={NEW_X} y={rowY(i)} anchor="start" size="sm" mono weight={700} tone={wrong ? 'danger' : TONE[seat.kind]} show={c.at(at)} delay={s === at ? 1.4 : wrong ? 0.6 : 0}>
            {wrong ? '6' : String(seat.to)}
          </Label>
        );
      })}
      {SEATS.map((seat, i) => s === STEP_OF[seat.kind] && <Travel key={seat.id} path={RULE_PATHS[i]!} label={RULE[seat.kind]} tone={TONE[seat.kind]} delay={0.4} duration={1} absorb />)}

      <Label x={440} y={520} anchor="start" weight={650} tone="accent" wrap={500} show={s === 0}>
        Goal: swap 1 with 2 and 3 with 4. Eli has no partner.
      </Label>
      <Label x={440} y={520} anchor="start" size="sm" weight={650} tone="accent" wrap={500} show={s === 1}>
        The names stay. Only the ids change.
      </Label>
      <Label x={440} y={520} anchor="start" size="sm" weight={650} tone="info" wrap={500} show={s === 2} delay={1.6}>
        Even ids: one seat back
      </Label>
      <Label x={440} y={520} anchor="start" size="sm" weight={650} tone="success" wrap={500} show={s === 3} delay={1.6}>
        Largest id and not even: keep the seat
      </Label>
      <Label x={440} y={520} anchor="start" size="sm" weight={650} tone="warning" wrap={500} show={s === 4} delay={1.6}>
        All other odd ids: one seat forward
      </Label>
      <Label x={440} y={rowY(4)} anchor="start" size="sm" weight={650} tone="danger" wrap={500} show={trap} delay={0.9}>
        Without line 3, Eli would sit in seat 6, which does not exist
      </Label>

      <Table label="result" columns={['id', 'student']} rows={sorted.map((r) => [r.to, ''])} x={RX} y={TY} rowH={RH} colW={[80, 140]} show={s === 6} />
      {sorted.map((r, i) => (
        <Label key={r.id} x={RX + 94} y={rowY(i)} anchor="start" size="sm" mono weight={650} tone={TONE[r.kind]} show={s === 6} delay={1.7}>
          {r.name}
        </Label>
      ))}
      {s === 6 && SEATS.map((r, i) => <Travel key={r.id} path={MOVE_PATHS[i]!} label={r.name} tone={TONE[r.kind]} delay={0.5} duration={1.2} absorb />)}
    </>
  );
}

export default defineChapter({
  title: 'Swap the students in every pair of seats',
  steps: [
    { caption: 'Five seats. Students in seats 1 and 2 swap, and so do 3 and 4. Eli in seat 5 has no partner and stays.' },
    { caption: 'The trick: do not move the names. Give each row a **new id**. `CASE` picks the new id by checking its tests from top to bottom.' },
    { caption: 'First test: is the id even? `id % 2` is the remainder after dividing by 2, so 0 means even. Ben goes from 2 to 1, and Dev from 4 to 3.', duration: 9500 },
    { caption: 'Second test: is this the largest id? Seat 5 is not even, so it reaches this line. Eli keeps seat 5.' },
    { caption: 'Everyone left has an odd id and a partner after them, so they move forward: Ana to 2, Cara to 4.' },
    {
      caption: 'Line 3 is easy to forget. Without it, Eli falls through to `id + 1` and lands in seat 6, which does not exist.',
      duration: 8500,
      checkpoint: {
        prompt: 'Suppose we delete line 3, the test for the last seat. Which new id does Eli get?',
        options: ['4', '5', '6'],
        answer: 2,
        explanation: 'Seat 5 is odd, so only the ELSE is left: 5 + 1 = 6.',
      },
    },
    { caption: '`ORDER BY id` sorts by the **new** id. Say it as: *even goes back one, odd goes forward one, an unpaired last seat stays*.', duration: 8000 },
  ],
  Scene,
});
