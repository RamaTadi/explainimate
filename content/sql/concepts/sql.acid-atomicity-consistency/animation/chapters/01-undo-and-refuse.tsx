'use client';
import { Box, CodeBlock, Label, SceneTitle, Table, codeLineY, defineChapter, useLessonClock, type Tone } from '@/lesson';

const BOTTOM = 722;
const CODE = { x: 40, y: 250, w: 560, lineH: 34 };
const TBL = { x: 660, y: 280, rowH: 44 };
const LETTERS = [
  { k: 'A', word: 'Atomicity' },
  { k: 'C', word: 'Consistency' },
  { k: 'I', word: 'Isolation' },
  { k: 'D', word: 'Durability' },
];

const ATOMIC = 'BEGIN;\nUPDATE accounts\nSET balance = balance - 100\nWHERE id = 1;\n-- the server crashes here';
const CONSIST = 'BEGIN;\nUPDATE accounts\nSET balance = balance - 600\nWHERE id = 1;';

/** balances per step: [Asha, Ben] */
const BAL: Record<number, [number, number]> = { 0: [500, 200], 1: [400, 200], 2: [500, 200], 3: [500, 200], 4: [500, 200], 5: [500, 200], 6: [500, 200] };

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const [a, b] = BAL[s] ?? BAL[6]!;
  const consistency = s >= 3;
  const letterTone = (i: number): Tone => {
    if (i >= 2) return 'faint';
    if (s === 0) return 'accent';
    if (i === 0) return s >= 1 && s <= 2 ? 'accent' : 'ink';
    return consistency ? 'accent' : 'ink';
  };
  const rowTint: Record<number, Tone> = s === 1 ? { 0: 'warning' } : s === 2 ? { 0: 'success' } : s === 4 ? { 0: 'success', 1: 'success' } : {};

  return (
    <>
      <SceneTitle sub="the A and the C of ACID">Atomicity and consistency</SceneTitle>

      {LETTERS.map((l, i) => (
        <Box key={l.k} x={130 + i * 247} y={175} w={220} h={64} label={l.word} labelSize="sm" tone={letterTone(i)} fill={letterTone(i) === 'accent' ? 'soft' : 'surface'} opacity={i >= 2 ? 0.45 : 1} />
      ))}

      <CodeBlock x={CODE.x} y={CODE.y} w={CODE.w} lineH={CODE.lineH} lang="sql" code={consistency ? CONSIST : ATOMIC} highlight={c.pick<number[]>({ 0: [], 1: [2, 3, 4], 2: [5], 3: [3], 4: [3], 5: [], 6: [] })} highlightTone={s === 4 ? 'danger' : s === 1 ? 'warning' : 'accent'} show={s >= 1} />

      <Table x={TBL.x} y={TBL.y} columns={['id', 'owner', 'balance']} colW={[50, 100, 120]} rowH={TBL.rowH} rows={[[1, 'Asha', a], [2, 'Ben', b]]} rowKeys={[1, 2]} label="accounts (stored table)" highlightRows={rowTint} />
      <Label x={TBL.x} y={TBL.y + TBL.rowH * 3 + 34} anchor="start" size="xs" mono tone={consistency ? 'accent' : 'muted'}>
        rule: CHECK (balance &gt;= 0)
      </Label>
      <Label x={TBL.x} y={TBL.y + TBL.rowH * 3 + 74} anchor="start" size="sm" tone="warning" wrap={300} show={s === 1}>
        provisional: not committed
      </Label>
      <Label x={TBL.x} y={TBL.y + TBL.rowH * 3 + 74} anchor="start" size="sm" tone="success" wrap={300} show={s === 2}>
        after restart: undone, 500 again
      </Label>
      <Label x={TBL.x} y={TBL.y + TBL.rowH * 3 + 74} anchor="start" size="sm" tone="danger" wrap={300} show={s === 3}>
        500 - 600 = -100?
      </Label>
      <Label x={TBL.x} y={TBL.y + TBL.rowH * 3 + 74} anchor="start" size="sm" tone="success" wrap={300} show={s === 4}>
        refused: nothing changed
      </Label>

      <Label x={CODE.x} y={codeLineY(CODE.y, 5, CODE.lineH) + 36} anchor="start" size="xs" mono weight={650} tone="danger" show={s === 4}>
        {'ERROR:  new row for relation "accounts" violates'}
      </Label>
      <Label x={CODE.x} y={codeLineY(CODE.y, 5, CODE.lineH) + 66} anchor="start" size="xs" mono weight={650} tone="danger" show={s === 4}>
        {'check constraint "accounts_balance_check"'}
      </Label>

      <Label x={CODE.x} y={560} anchor="start" size="sm" tone="muted" wrap={560} show={s === 5}>
        the database enforces rules it knows: CHECK, NOT NULL, UNIQUE, foreign keys
      </Label>
      <Label x={CODE.x} y={620} anchor="start" size="sm" tone="warning" wrap={560} show={s === 5}>
        &quot;the total stays 700&quot; is your code&apos;s job: credit 1,000 by mistake and every rule still passes
      </Label>

      <Label x={500} y={BOTTOM} size="sm" tone="muted" wrap={900} show={s === 0}>
        four guarantees a database gives every transaction
      </Label>
      <Label x={500} y={BOTTOM} size="sm" tone="accent" wrap={900} show={s === 2}>
        atomicity: all of the transaction happens, or none of it
      </Label>
      <Label x={500} y={BOTTOM} size="sm" tone="accent" wrap={900} show={s === 4}>
        consistency: only valid states; a broken step fails the whole transaction
      </Label>
      <Label x={500} y={BOTTOM} size="sm" tone="muted" wrap={900} show={s === 6}>
        put important rules in the database, so every program obeys them
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Undo the half-done, refuse the invalid',
  steps: [
    { caption: '**ACID** names four guarantees a database gives every transaction: **Atomicity**, **Consistency**, **Isolation**, **Durability**. Here: the first two, on the bank example with the rule "no balance below 0".', duration: 9000 },
    { caption: 'A transfer starts: Asha\'s debit runs, so her balance is provisionally 400. Then the server **crashes**, before the credit and before `COMMIT`.', duration: 7500 },
    { caption: '**Atomicity** ("cannot be split"): after the restart the database undoes the uncommitted debit. Asha has 500 again. A transfer is applied completely or not at all, never half.', duration: 8500 },
    { caption: 'Now a transaction tries to take **600** from Asha, who has 500. Her balance would become -100, but the table declares `CHECK (balance >= 0)`. What does the database do?', duration: 8000 },
    {
      caption: '**Consistency**: a transaction can only move the database from one **valid** state to another. The change breaks a declared rule, so it is **refused**; the transaction is failed and must be rolled back. Balances stay 500 and 200.',
      checkpoint: {
        prompt: 'With CHECK (balance >= 0), a transaction tries to set Asha\'s balance to -100. What happens?',
        options: ['The balance becomes -100 and a warning is logged', 'The statement is refused and the transaction must roll back', 'The balance is silently set to 0'],
        answer: 1,
        explanation: 'Constraints are checked on every change. A violation raises an error, and in PostgreSQL the whole transaction is failed until you ROLLBACK.',
      },
      duration: 10500,
    },
    { caption: 'The part people miss: the database enforces only the rules it **knows about**. "Money is moved, not created" is not a constraint; it holds because your transaction debits and credits the same amount. Consistency is shared with your code.', duration: 10000 },
    { caption: 'Interview line: atomicity means all or nothing, so a crash midway is undone; consistency means only valid states, so a rule-breaking change is refused. Judgment: declare important rules as **constraints**, so every program and script obeys them.', duration: 10000 },
  ],
  Scene,
});
