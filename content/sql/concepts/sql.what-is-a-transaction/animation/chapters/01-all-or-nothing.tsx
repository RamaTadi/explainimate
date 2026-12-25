'use client';
import { Box, CodeBlock, Label, SceneTitle, Table, codeLineY, defineChapter, useLessonClock, type Tone } from '@/lesson';

const BOTTOM = 722;
const CODE = { x: 40, y: 130, w: 560, lineH: 34 };
const TBL = { x: 650, y: 180, rowH: 44 };

const UPDATES = 'UPDATE accounts\nSET balance = balance - 100\nWHERE id = 1;\nUPDATE accounts\nSET balance = balance + 100\nWHERE id = 2;';
const TX = `BEGIN;\n${UPDATES}\nCOMMIT;`;

/** balances per step: [Asha, Ben] */
const BAL: Record<number, [number, number]> = { 0: [500, 200], 1: [400, 200], 2: [500, 200], 3: [500, 200], 4: [400, 300], 5: [400, 300] };

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const tx = s >= 2;
  const [a, b] = BAL[s] ?? BAL[5]!;
  const total = a + b;
  const rowTint: Record<number, Tone> = s === 1 ? { 0: 'danger' } : s === 3 ? { 0: 'success', 1: 'success' } : s >= 4 ? { 0: 'success', 1: 'success' } : {};
  const code = tx ? TX : UPDATES;
  const lines = code.split('\n').length;
  const blockH = lines * CODE.lineH + 24;
  // the crash happens right after the first UPDATE finishes
  const crashLine = tx ? 4 : 3;
  const crashY = codeLineY(CODE.y, crashLine, CODE.lineH) + CODE.lineH / 2;

  return (
    <>
      <SceneTitle sub="all of it, or none of it">What a transaction is</SceneTitle>

      <CodeBlock x={CODE.x} y={CODE.y} w={CODE.w} lineH={CODE.lineH} lang="sql" code={code} highlight={c.pick<number[]>({ 0: [], 1: [1, 2, 3], 2: [1, 8], 3: [2, 3, 4], 4: [8], 5: [] })} highlightTone={s === 1 ? 'danger' : s === 4 ? 'success' : 'accent'} />
      <Box x={CODE.x + CODE.w / 2} y={CODE.y + blockH / 2} w={CODE.w + 24} h={blockH + 24} fill="none" dashed tone="accent" strokeWidth="bold" show={tx} />
      <Label x={CODE.x + CODE.w / 2} y={CODE.y + blockH + 44} size="sm" weight={650} tone="accent" show={tx}>
        one transaction = one unit of work
      </Label>

      <Label x={CODE.x + CODE.w - 16} y={crashY} anchor="end" size="sm" mono weight={700} tone="danger" show={s === 1 || s === 3}>
        ✕ crash here
      </Label>

      <Table x={TBL.x} y={TBL.y} columns={['id', 'owner', 'balance']} colW={[50, 100, 120]} rowH={TBL.rowH} rows={[[1, 'Asha', a], [2, 'Ben', b]]} rowKeys={[1, 2]} label="accounts (stored table)" highlightRows={rowTint} />
      <Label x={TBL.x} y={TBL.y + TBL.rowH * 3 + 40} anchor="start" size="md" mono weight={650} tone={total === 700 ? 'success' : 'danger'}>
        {`total: ${total}`}
      </Label>
      <Label x={TBL.x} y={TBL.y + TBL.rowH * 3 + 84} anchor="start" size="sm" tone="danger" wrap={320} show={s === 1}>
        100 vanished: debited, never credited
      </Label>
      <Label x={TBL.x} y={TBL.y + TBL.rowH * 3 + 84} anchor="start" size="sm" tone="success" wrap={320} show={s === 3}>
        undone back to BEGIN: nothing lost
      </Label>
      <Label x={TBL.x} y={TBL.y + TBL.rowH * 3 + 84} anchor="start" size="sm" tone="success" wrap={320} show={s === 4}>
        both changes applied together
      </Label>

      <Label x={500} y={BOTTOM} size="sm" tone="muted" wrap={900} show={s === 0}>
        a transfer is two statements: debit one account, credit the other
      </Label>
      <Label x={500} y={BOTTOM} size="sm" tone="danger" wrap={900} show={s === 1}>
        each statement was correct; only one of them happened
      </Label>
      <Label x={500} y={BOTTOM} size="sm" tone="accent" wrap={900} show={s === 2}>
        BEGIN ... COMMIT: changes stay provisional until COMMIT
      </Label>
      <Label x={500} y={BOTTOM} size="sm" tone="muted" wrap={900} show={s === 5}>
        other users see the data before or after, never half-done
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'All or nothing',
  steps: [
    { caption: 'Move 100 from Asha to Ben. That takes **two** statements: take 100 from account 1, add 100 to account 2. The total in the bank is 700 and should stay 700.', duration: 8000 },
    { caption: 'Without protection: the first `UPDATE` runs, then the server **crashes** before the second. Asha has 400, Ben still 200. **100 has vanished**. Each statement was fine; the problem is that only one happened.', duration: 9500 },
    { caption: 'A **transaction** groups statements into **one unit of work**: all of them take effect, or none do. `BEGIN` starts it. Changes inside are **provisional** until `COMMIT` makes them all permanent together.', duration: 9000 },
    {
      caption: 'Same crash, now inside the transaction. There was no `COMMIT`, so the database **undoes** every change since `BEGIN`: back to 500 and 200. Nothing lost. (`ROLLBACK` does the same on purpose.)',
      checkpoint: {
        prompt: 'Inside BEGIN ... COMMIT, the server crashes after the first UPDATE. What are the balances afterwards?',
        options: ['Asha 400, Ben 200', 'Asha 500, Ben 200', 'Asha 400, Ben 300'],
        answer: 1,
        explanation: 'Nothing was committed, so every change since BEGIN is undone. The table is exactly as it was before the transaction.',
      },
      duration: 9500,
    },
    { caption: 'When both statements succeed, `COMMIT` makes them permanent **at the same moment**: 400 and 300. Total still 700. There is no state in between that anyone can end up in.', duration: 8500 },
    { caption: 'Bonus: others never see the half-done state. Interview line: "a transaction is an all-or-nothing group of statements". Judgment check: ask "if we fail between these two changes, is the data broken?" If yes, they belong in one transaction.', duration: 10500 },
  ],
  Scene,
});
