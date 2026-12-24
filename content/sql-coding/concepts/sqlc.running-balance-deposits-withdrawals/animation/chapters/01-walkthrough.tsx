'use client';
import { Box, CodeBlock, Label, Meter, SceneTitle, Table, Travel, defineChapter, useLessonClock, type Point, type Tone } from '@/lesson';

// Roles: success = money in, warning = money out, accent = the balance, danger = the wrong plain sum.
const QUERY = `SELECT txn_id, type, amount,
  SUM(CASE type
        WHEN 'deposit' THEN amount
        WHEN 'withdrawal' THEN -amount
      END) OVER (ORDER BY txn_id) AS balance
FROM transactions
ORDER BY txn_id;`;

const TXNS = [
  { id: 1, type: 'deposit', amount: 500, signed: '+500', balance: 500 },
  { id: 2, type: 'withdrawal', amount: 200, signed: '-200', balance: 300 },
  { id: 3, type: 'deposit', amount: 100, signed: '+100', balance: 400 },
  { id: 4, type: 'withdrawal', amount: 250, signed: '-250', balance: 150 },
  { id: 5, type: 'deposit', amount: 50, signed: '+50', balance: 200 },
] as const;
const toneOf = (type: string): Tone => (type === 'deposit' ? 'success' : 'warning');

const TX = 40;
const TY = 410;
const RH = 46;
const rowY = (i: number) => TY + RH * (i + 1) + RH / 2;
const AMOUNT_X = TX + 90 + 160 + 14;
const SIGNED_X = AMOUNT_X + 110;
const BALANCE_X = SIGNED_X + 110;
const BOX: Point = [810, 510];
const SIGN: Point[][] = TXNS.map((_, i) => [[AMOUNT_X + 22, rowY(i)], [SIGNED_X + 28, rowY(i)]]);
const TO_BOX: Point[][] = TXNS.map((_, i) => [[SIGNED_X + 28, rowY(i)], [BOX[0] - 60, BOX[1]]]);
const SUMS = ['500', '500 - 200 = 300', '300 + 100 = 400', '400 - 250 = 150', '150 + 50 = 200'];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const last = s === 7;
  const running = c.during(3, 6);
  /** Rows that have a balance; the last one is the current row. */
  const done = c.pick({ 0: 0, 3: 1, 4: 2, 5: 3, 6: 5 });
  const tint: Record<number, Tone> = {};
  if (s === 2) TXNS.forEach((t, i) => (tint[i] = toneOf(t.type)));
  if (running) tint[done - 1] = 'accent';
  const cols = last ? ['txn_id', 'type', 'amount', 'balance'] : c.at(2) ? ['txn_id', 'type', 'amount', 'signed', 'balance'] : ['txn_id', 'type', 'amount'];

  return (
    <>
      <SceneTitle>Balance after every transaction</SceneTitle>
      <CodeBlock x={40} y={92} w={760} lineH={36} lang="sql" code={QUERY} focus highlight={c.pick<number[]>({ 0: [], 1: [], 2: [2, 3, 4], 3: [5], 7: [] })} />

      <Table
        label={last ? 'result' : 'transactions'}
        columns={cols}
        rows={TXNS.map((t) => [t.id, t.type, t.amount, ...cols.slice(3).map(() => '')])}
        x={TX}
        y={TY}
        rowH={RH}
        colW={last ? [90, 160, 110, 120] : [90, 160, 110, 110, 120]}
        highlightRows={tint}
      />
      {TXNS.map((t, i) => (
        <g key={t.id}>
          <Label x={SIGNED_X} y={rowY(i)} anchor="start" size="sm" mono weight={700} tone={toneOf(t.type)} show={c.during(2, 6)} delay={s === 2 ? 1.2 + i * 0.25 : 0}>
            {t.signed}
          </Label>
          <Label key={last ? 'final' : 'calc'} x={last ? SIGNED_X : BALANCE_X} y={rowY(i)} anchor="start" size="sm" mono weight={700} tone="accent" show={i < done} delay={last ? 0 : s === 6 && i === 4 ? 3.2 : i === done - 1 || (s === 6 && i === 3) ? 1.4 : 0}>
            {String(t.balance)}
          </Label>
        </g>
      ))}

      <Label x={660} y={530} anchor="start" size="sm" weight={650} tone="muted" wrap={310} show={s === 0}>
        Every amount is positive. Only the type tells us if money came in or went out.
      </Label>

      <Label x={660} y={500} anchor="start" size="sm" weight={650} tone="danger" wrap={310} show={s === 1} delay={0.4}>
        SUM(amount) = 500 + 200 + 100 + 250 + 50
      </Label>
      <Label x={660} y={580} anchor="start" size="lg" mono weight={700} tone="danger" show={s === 1} delay={1.1}>
        1100
      </Label>
      <Label x={760} y={580} anchor="start" size="sm" weight={650} tone="danger" show={s === 1} delay={1.1}>
        too much
      </Label>

      <Label x={690} y={500} anchor="start" size="sm" weight={650} tone="success" show={s === 2} delay={0.6}>
        deposit: keep it (+)
      </Label>
      <Label x={690} y={550} anchor="start" size="sm" weight={650} tone="warning" show={s === 2} delay={1}>
        withdrawal: flip it (-)
      </Label>

      <Box x={BOX[0]} y={BOX[1]} w={290} h={100} tag="balance" tone="accent" glow show={running} />
      {/* The new balance appears when the signed amount has arrived. */}
      {SUMS.slice(0, 3).map((sum, i) => (
        <Label key={sum} x={BOX[0]} y={BOX[1]} size="sm" mono weight={650} show={s === i + 3} delay={1.15}>
          {sum}
        </Label>
      ))}
      <Label x={BOX[0]} y={BOX[1] - 20} size="sm" mono weight={650} show={s === 6} delay={1.15}>
        {SUMS[3]!}
      </Label>
      <Label x={BOX[0]} y={BOX[1] + 22} size="sm" mono weight={650} show={s === 6} delay={2.95}>
        {SUMS[4]!}
      </Label>
      <Meter x={BOX[0] - 145} y={610} w={290} h={22} tone="accent" value={(s === 6 ? 200 : done ? TXNS[done - 1]!.balance : 0) / 500} delay={s === 6 ? 2.9 : 1.1} duration={0.6} show={running} />
      <Label x={BOX[0]} y={655} size="sm" tone="muted" show={running}>
        it goes up and down
      </Label>

      <Label x={600} y={530} anchor="start" size="sm" weight={650} tone="muted" wrap={360} show={last} delay={0.4}>
        5 transactions in, 5 balances out. The last one, 200, is the balance now.
      </Label>

      {s === 2 && TXNS.map((t, i) => <Travel key={t.id} path={SIGN[i]!} label={String(t.amount)} tone={toneOf(t.type)} delay={0.3 + i * 0.25} duration={0.8} absorb />)}
      {c.during(3, 5) && <Travel key={s} path={TO_BOX[done - 1]!} label={TXNS[done - 1]!.signed} tone={toneOf(TXNS[done - 1]!.type)} delay={0.3} duration={0.9} absorb />}
      {s === 6 && (
        <>
          <Travel path={TO_BOX[3]!} label="-250" tone="warning" delay={0.3} duration={0.9} absorb />
          <Travel path={TO_BOX[4]!} label="+50" tone="success" delay={2.1} duration={0.9} absorb />
        </>
      )}
    </>
  );
}

export default defineChapter({
  title: 'Account balance after every deposit and withdrawal',
  steps: [
    { caption: 'Five transactions on one account. We want the **balance** after each one, but the table stores only positive amounts and a `type`.', duration: 8000 },
    { caption: 'Adding up `amount` as it is stored goes wrong. It counts withdrawals as money coming in and ends at 1100.', duration: 8000 },
    { caption: 'So first give each amount a **sign**. `CASE` looks at the type: a deposit stays as it is, and a withdrawal becomes a minus number.', duration: 9000 },
    { caption: 'Now add the signed amounts from the top down. `OVER (ORDER BY txn_id)` means: for each row, add this row and all earlier ones. The first balance is **500**.', duration: 10000 },
    {
      caption: 'The second amount is -200. Adding a minus number lowers the balance: 500 - 200 = **300**.',
      duration: 8000,
      checkpoint: {
        prompt: 'The balance is 500. Next comes a withdrawal of 200. What does the running sum add?',
        options: ['200', '-200', 'Nothing, it skips withdrawals'],
        answer: 1,
        explanation: '`CASE` turned the withdrawal into -200, so the sum goes down to 300.',
      },
    },
    { caption: 'Then a deposit of 100. The balance goes up again: 300 + 100 = **400**.' },
    { caption: 'The last two rows work the same way: 400 - 250 = 150, then 150 + 50 = **200**.', duration: 8000 },
    { caption: 'That is the result: every transaction with its balance. Say it as: *sign the amounts with CASE, then take a running sum*.', duration: 8000 },
  ],
  Scene,
});
