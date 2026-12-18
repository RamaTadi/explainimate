'use client';
import { Arrow, Box, CodeBlock, Label, SceneTitle, Table, Travel, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   high-water mark accent · rows in flight warning · not yet loaded warning
 *   a row left behind danger · the lookback fix success · tables ink
 */

type R = [number, string];
const SRC: Record<number, R[]> = {
  0: [[1, '09:00'], [2, '09:05'], [3, '09:10']],
  2: [[1, '09:00'], [3, '09:10'], [4, '09:20'], [2, '09:25']],
  4: [[1, '09:00'], [3, '09:10'], [4, '09:20'], [5, '09:22'], [2, '09:25'], [6, '09:40']],
};
const TGT: Record<number, R[]> = {
  0: [],
  1: [[1, '09:00'], [2, '09:05'], [3, '09:10']],
  3: [[1, '09:00'], [2, '09:25'], [3, '09:10'], [4, '09:20']],
  5: [[1, '09:00'], [2, '09:25'], [3, '09:10'], [4, '09:20'], [6, '09:40']],
  7: [[1, '09:00'], [2, '09:25'], [3, '09:10'], [4, '09:20'], [5, '09:22'], [6, '09:40']],
};
/** mark value and the source row index the mark line sits under (-1 = none) */
const MARK: Record<number, [string, number]> = {
  0: ['none yet', -1],
  1: ['09:10', 2],
  2: ['09:10', 1],
  3: ['09:25', 3],
  4: ['09:25', 4],
  5: ['09:40', 5],
};
const QUERY: Record<number, string> = {
  1: 'SELECT * FROM src.orders',
  3: "SELECT * FROM src.orders WHERE updated_at > '09:10'",
  5: "SELECT * FROM src.orders WHERE updated_at > '09:25'",
  7: "... WHERE updated_at > '09:25' - INTERVAL '15 minutes'",
};
const RUN: Record<number, string> = { 1: 'run 1 at 09:15', 3: 'run 2 at 09:30', 5: 'run 3 at 09:45', 7: 'run 3 with lookback' };

const SX = 40;
const TX = 650;
const TY = 262;
const RH = 46;
const W = 240;
const lineY = (k: number) => TY + RH * (k + 2);
const rowY = (i: number) => TY + RH * (i + 1) + RH / 2;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const main = s <= 7 && s !== 6;
  const src = c.pick(SRC);
  const tgt = c.pick(TGT);
  const [mark, k] = s === 7 ? (['09:40', 5] as [string, number]) : c.pick(MARK);

  const srcHl: Record<number, Tone> = {};
  src.forEach(([id], i) => {
    if (s >= 4 && id === 5) srcHl[i] = s === 7 ? 'success' : 'danger';
    else if (i > k && s !== 1 && s !== 3 && s !== 5) srcHl[i] = 'warning';
  });
  const tgtHl: Record<number, Tone> = {};
  tgt.forEach(([id], i) => {
    if (s === 3 && (id === 2 || id === 4)) tgtHl[i] = 'warning';
    if (s === 5 && id === 6) tgtHl[i] = 'warning';
    if (s === 7 && id === 5) tgtHl[i] = 'success';
  });

  const flying: number[] = s === 1 ? [1, 2, 3] : s === 3 ? [4, 2] : s === 5 ? [6] : s === 7 ? [4, 5, 2, 6] : [];
  const srcIdx = (id: number) => src.findIndex((r) => r[0] === id);

  return (
    <>
      <SceneTitle sub="remember the largest updated_at loaded; next run reads above it">The high-water mark</SceneTitle>

      <Table x={SX} y={TY} label="src.orders (by updated_at)" columns={['id', 'updated_at']} colW={[70, 170]} rowH={RH} rows={src} rowKeys={src.map((r) => r[0])} highlightRows={srcHl} show={main} />
      <Table x={TX} y={TY} label="warehouse copy" columns={['id', 'updated_at']} colW={[70, 170]} rowH={RH} rows={tgt} rowKeys={tgt.map((r) => r[0])} highlightRows={tgtHl} show={main} delay={s === 1 || s === 3 || s === 5 || s === 7 ? 1.6 : 0} />

      {/* the mark: a line across the source, and a box holding its value */}
      {k >= 0 && <Arrow key="markline" from={[SX - 10, lineY(k)]} to={[SX + W + 40, lineY(k)]} head="none" dashed tone="accent" width="bold" show={main} />}
      <Label x={SX + W + 50} y={lineY(k)} anchor="start" size="xs" tone="accent" show={main && k >= 0}>
        mark
      </Label>
      <Box x={470} y={170} w={300} h={70} label={`high-water mark: ${mark}`} labelSize="sm" sub={RUN[s]} tone="accent" fill="soft" glow={s === 1 || s === 3 || s === 5} show={main} delay={s === 1 || s === 3 || s === 5 ? 2.2 : 0} />

      {/* rows travel to the copy */}
      {flying.map((id, j) => (
        <Travel key={`t${s}-${id}`} path={[[SX + W + 10, rowY(srcIdx(id))], [TX - 10, rowY(Math.min(j + 1, 5))]]} label={`id ${id}`} tone="warning" absorb delay={0.3 + j * 0.3} duration={1.1} />
      ))}

      {/* notes beside rows */}
      <Label x={SX + W + 110} y={rowY(3)} anchor="start" size="xs" tone="muted" show={s === 2} delay={0.5}>
        order 2 changed again
      </Label>
      <Label x={SX + W + 80} y={rowY(3)} anchor="start" size="xs" tone="danger" show={s === 4} delay={0.6}>
        written 09:22, committed 09:31
      </Label>
      <Label x={SX + W + 80} y={rowY(3) + 32} anchor="start" size="xs" tone="danger" show={s === 4} delay={1.2}>
        already behind the mark
      </Label>
      <Label x={SX + W + 80} y={rowY(3)} anchor="start" size="sm" tone="danger" show={s === 5} delay={2}>
        never loaded
      </Label>
      <Label x={470} y={440} size="sm" tone="success" wrap={280} show={s === 3} delay={2}>
        merge: 2 updated, 4 inserted
      </Label>
      <Label x={470} y={300} size="sm" tone="success" wrap={280} show={s === 7} delay={2}>
        4 and 2 re-read: the merge updates them, no duplicates
      </Label>

      {/* the query for this run */}
      {QUERY[s] && <CodeBlock key={`q${s}`} x={40} y={612} w={920} lang="sql" code={QUERY[s]!} highlight={[1]} highlightTone={s === 7 ? 'success' : 'accent'} lineNumbers={false} />}

      {/* other ways the timestamp lies */}
      <Table
        x={60}
        y={190}
        columns={['the timestamp lies when…', 'result']}
        colW={[500, 380]}
        rowH={66}
        rows={[
          ['a transaction commits late', 'row lands behind the mark'],
          ['an app skips updated_at', 'change never seen'],
          ["two servers' clocks disagree", 'rows land behind the mark'],
          ['a row is deleted', 'nothing left to read'],
        ]}
        highlightCols={{ 1: 'danger' }}
        show={s === 6}
      />
      <Label x={500} y={560} size="sm" tone="danger" wrap={880} show={s === 6} delay={0.8}>
        all silent: no error, just missing or stale rows
      </Label>

      {/* summary */}
      <Table
        x={60}
        y={190}
        columns={['each run', '']}
        colW={[80, 800]}
        rowH={66}
        rows={[
          ['1', 'read rows WHERE updated_at > mark - lookback'],
          ['2', 'merge into the copy by id'],
          ['3', 'after success, save mark = max(updated_at)'],
        ]}
        highlightRows={{ 0: 'success', 2: 'accent' }}
        show={s === 8}
      />
      <Label x={500} y={500} size="sm" tone="muted" wrap={880} show={s === 8} delay={0.8}>
        deletes or timestamps you cannot trust: change data capture or a periodic full reload
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Moving the mark',
  steps: [
    { caption: 'A source `orders` table with an `updated_at` column, set whenever a row is written. An incremental load keeps a **high-water mark**: the largest `updated_at` it has loaded. There is none yet.', duration: 10500 },
    { caption: 'Run 1 has no mark, so it reads everything: orders 1, 2 and 3. Only **after** the copy succeeds does it save the mark, 09:10. A crash before that would simply repeat the run.', duration: 10500 },
    { caption: 'Life goes on. Order 4 arrives at 09:20, and order 2 is changed at 09:25, so it moves below the mark line. Everything below the line is new to the warehouse.', duration: 9500 },
    {
      caption: 'Run 2 reads `updated_at > \'09:10\'` and gets orders 4 and 2. The **merge** updates order 2 in place and inserts order 4, so nothing is duplicated. The mark moves to 09:25.',
      duration: 12000,
      checkpoint: {
        prompt: 'The mark is 09:10. Rows: 1 at 09:00, 3 at 09:10, 4 at 09:20, 2 at 09:25. Which rows does run 2 read?',
        options: ['Only order 4', 'Orders 4 and 2', 'All four orders'],
        answer: 1,
        explanation: 'Both 09:20 and 09:25 are above 09:10. Order 3 is exactly at the mark, and the query uses >, so it is not read again.',
      },
    },
    { caption: 'The trap. A **transaction** (changes that become visible together, on commit) wrote order 5 at 09:22 but committed at 09:31. Run 2 at 09:30 could not see it. Now it is visible, but 09:22 is already **behind the mark**.', duration: 13000 },
    { caption: 'Run 3 reads `updated_at > \'09:25\'` and gets only order 6. The mark moves to 09:40. Order 5 will never be above the mark again: it is silently lost. No error, no alert.', duration: 11000 },
    { caption: 'Late commits are one way the timestamp lies. An app that changes a row without touching `updated_at`, servers whose clocks disagree, and deleted rows cause the same silent gaps.', duration: 11000 },
    { caption: 'The fix is a **lookback window**: read from a little before the mark, here 15 minutes. Run 3 now also reads orders 4, 5 and 2. Order 5 is caught, and the merge turns the re-read rows into harmless updates.', duration: 13000 },
    { caption: 'The interview answer: keep a high-water mark, read rows above it minus a lookback window, merge by key, and save the new mark only after success. For deletes or untrustworthy timestamps, use change data capture or a periodic full reload.', duration: 12500 },
  ],
  Scene,
});
