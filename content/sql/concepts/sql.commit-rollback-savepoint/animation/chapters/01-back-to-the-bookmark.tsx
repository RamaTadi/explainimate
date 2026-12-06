'use client';
import { Arrow, Box, CodeBlock, Label, SceneTitle, Table, defineChapter, useLessonClock, type Tone } from '@/lesson';

const BOTTOM = 722;
const CODE = "BEGIN;\nINSERT INTO orders\nVALUES (105, 1, 15.00, '2026-03-01');\nSAVEPOINT before_discount;\nUPDATE orders SET amount = 0\nWHERE id = 105;\nROLLBACK TO SAVEPOINT before_discount;\nCOMMIT;";
const TBL = { x: 690, y: 180 };
const CHIP_Y = 570;
const chipX = (i: number) => 105 + i * 158;

interface Chip {
  label: string;
  at: number; // step it appears
}
const CHIPS: Chip[] = [
  { label: 'BEGIN', at: 0 },
  { label: 'INSERT', at: 0 },
  { label: 'SAVEPOINT', at: 1 },
  { label: 'UPDATE', at: 2 },
  { label: 'ROLLBACK TO', at: 3 },
  { label: 'COMMIT', at: 4 },
];

function chipTone(i: number, s: number): Tone {
  if (i === 2) return 'accent';
  if (i === 3) return s === 2 ? 'danger' : 'faint';
  if (i === 4) return 'warning';
  if (i === 5) return 'success';
  return s >= 4 ? 'success' : 'ink';
}

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const amount = s === 2 ? '0.00' : '15.00';
  const rowTone: Tone = s >= 4 ? 'success' : s === 2 ? 'danger' : 'warning';
  const status = s >= 4 ? 'committed: permanent, visible to all' : 'provisional: only this session sees it';

  return (
    <>
      <SceneTitle sub="ending a transaction, or part of one">COMMIT, ROLLBACK, SAVEPOINT</SceneTitle>

      <CodeBlock x={40} y={130} w={600} lineH={34} lang="sql" code={CODE} reveal={c.pick<number>({ 0: 3, 1: 4, 2: 6, 3: 7, 4: 8 })} highlight={c.pick<number[]>({ 0: [1, 2, 3], 1: [4], 2: [5, 6], 3: [7], 4: [8], 5: [] })} highlightTone={s === 2 ? 'danger' : s === 4 ? 'success' : s === 3 ? 'warning' : 'accent'} />

      <Table x={TBL.x} y={TBL.y} columns={['id', 'amount']} colW={[90, 130]} rowH={46} rows={[[105, amount]]} rowKeys={[105]} label="orders: new row" highlightRows={{ 0: rowTone }} />
      <Label x={TBL.x} y={TBL.y + 46 * 2 + 36} anchor="start" size="sm" tone={rowTone} wrap={280}>
        {status}
      </Label>

      {/* the transaction as a row of events */}
      {CHIPS.map((ch, i) => (
        <Box key={ch.label} x={chipX(i)} y={CHIP_Y} w={144} h={52} label={ch.label} mono labelSize="xs" tone={chipTone(i, s)} fill="soft" show={s >= ch.at} opacity={i === 3 && s >= 3 ? 0.4 : 1} glow={i === 2 && s === 1} />
      ))}
      {CHIPS.slice(1).map((ch, i) => (
        <Arrow key={`a${ch.label}`} from={[chipX(i) + 72, CHIP_Y]} to={[chipX(i + 1) - 72, CHIP_Y]} tone="faint" show={s >= ch.at} trim={[2, 2]} />
      ))}
      <Label x={chipX(2)} y={CHIP_Y - 50} size="xs" tone="accent" show={s >= 1}>
        bookmark
      </Label>
      <Arrow from={[chipX(4), CHIP_Y + 26]} to={[chipX(2), CHIP_Y + 26]} bend={-0.35} tone="warning" show={s >= 3} draw label="undo back to here" labelSize="xs" />
      <Arrow from={[chipX(4), CHIP_Y - 26]} to={[chipX(0), CHIP_Y - 26]} bend={0.3} tone="danger" dashed show={s === 5} draw label="plain ROLLBACK: back to BEGIN, order 105 gone" labelSize="xs" />

      <Label x={500} y={BOTTOM} size="sm" tone="warning" wrap={900} show={s === 0}>
        inside BEGIN, changes are provisional
      </Label>
      <Label x={500} y={BOTTOM} size="sm" tone="danger" wrap={900} show={s === 2}>
        a mistake after the bookmark
      </Label>
      <Label x={500} y={BOTTOM} size="sm" tone="warning" wrap={900} show={s === 3}>
        only the work after the savepoint is undone; the transaction stays open
      </Label>
      <Label x={500} y={BOTTOM} size="sm" tone="muted" wrap={900} show={s === 5}>
        autocommit: without BEGIN, every statement commits on its own at once
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Back to the bookmark',
  steps: [
    { caption: '`BEGIN` opens a transaction. We insert order 105. Until the transaction ends, the new row is **provisional**: only this session can see it.', duration: 7500 },
    { caption: '`SAVEPOINT before_discount` puts a **bookmark** inside the transaction: "everything up to here is fine".', duration: 6500 },
    { caption: 'Then a mistake: an `UPDATE` sets the amount to 0 instead of applying a small discount.', duration: 6000 },
    {
      caption: '`ROLLBACK TO SAVEPOINT before_discount` undoes only the changes made **after** the bookmark. The amount is back to 15.00, the insert is kept, and the transaction is **still open**.',
      checkpoint: {
        prompt: 'After ROLLBACK TO SAVEPOINT before_discount, what remains of the transaction\'s work?',
        options: ['Nothing: the whole transaction is undone', 'The INSERT is kept; only the UPDATE is undone', 'Both the INSERT and the UPDATE are kept'],
        answer: 1,
        explanation: 'Rolling back to a savepoint undoes only what happened after it. The INSERT came before the bookmark, so it stays, still uncommitted.',
      },
      duration: 9500,
    },
    { caption: '`COMMIT` makes every remaining change **permanent** and visible to everyone: order 105 is stored with 15.00.', duration: 6500 },
    { caption: 'A plain `ROLLBACK` instead would have undone everything back to `BEGIN`. And without `BEGIN`, most tools run in **autocommit**: each statement is its own transaction, committed the moment it succeeds. Know which mode your code runs in.', duration: 10500 },
  ],
  Scene,
});
