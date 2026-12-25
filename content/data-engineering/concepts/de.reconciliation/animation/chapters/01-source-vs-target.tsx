'use client';
import { Arrow, Box, CodeBlock, Label, SceneTitle, Table, defineChapter, useLessonClock } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   source and target tables ink · a check that agrees success
 *   a check that disagrees / missing row danger · duplicated row warning
 */

const SRC = [[1, 120], [2, 45], [3, 300], [4, 80], [5, 60], [6, 75]];
const TGT = [[1, 120], [2, 45], [2, 45], [3, 300], [5, 60], [6, 75]];
// worked numbers (computed): source 6 rows, sum 680, 6 distinct ids; target 6 rows, sum 645, 5 distinct ids

const SX = 70;
const TX = 730;
const TY = 180;
const RH = 44;
const COLW = [70, 130];
const MID = 500;

function Check({ y, label, sub, ok, show, glow, delay = 0 }: { y: number; label: string; sub: string; ok: boolean; show: boolean; glow?: boolean; delay?: number }) {
  return (
    <Box x={MID} y={y} w={320} h={78} label={label} sub={sub} mono labelSize="sm" tone={ok ? 'success' : 'danger'} fill="soft" glow={glow} glowTone={ok ? 'success' : 'danger'} show={show} delay={delay} />
  );
}

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const tables = s <= 4;
  const bad = s >= 3 && s <= 4;

  return (
    <>
      <SceneTitle sub="compute the same numbers on both sides and compare them">Source vs target</SceneTitle>

      <Table x={SX} y={TY} label="source: app database" columns={['id', 'amount']} colW={COLW} rowH={RH} rows={SRC} highlightRows={bad ? { 3: 'danger' } : {}} show={tables} />
      <Table x={TX} y={TY} label="target: warehouse" columns={['id', 'amount']} colW={COLW} rowH={RH} rows={TGT} highlightRows={bad ? { 1: 'warning', 2: 'warning' } : {}} show={tables} delay={0.4} />
      <Arrow from={[285, 250]} to={[715, 250]} tone="muted" dashed label="nightly load: no errors" labelSize="xs" show={s === 0} delay={0.8} />
      <Label x={MID} y={400} size="sm" tone="muted" wrap={360} show={s === 0} delay={1.4}>
        did every row arrive, exactly once?
      </Label>

      {/* the three checks */}
      <Check y={260} label="COUNT(*)" sub="6 = 6 · match" ok show={s >= 1 && s <= 4} glow={s === 1} delay={s === 1 ? 0.4 : 0} />
      <Check y={360} label="SUM(amount)" sub="680 ≠ 645 · mismatch" ok={false} show={s >= 2 && s <= 4} glow={s === 2} delay={s === 2 ? 0.6 : 0} />
      <Check y={460} label="COUNT(DISTINCT id)" sub="6 ≠ 5 · mismatch" ok={false} show={s >= 3 && s <= 4} glow={s === 3} delay={s === 3 ? 1.2 : 0} />

      <Label x={170} y={530} size="sm" tone="danger" show={bad} delay={0.6}>
        id 4: missing in target
      </Label>
      <Label x={830} y={530} size="sm" tone="warning" show={bad} delay={0.9}>
        id 2: loaded twice
      </Label>

      <CodeBlock
        x={40}
        y={570}
        w={920}
        lineH={38}
        code={'set(src_ids) - set(tgt_ids)                        # {4}\n[i for i, n in Counter(tgt_ids).items() if n > 1]  # [2]'}
        show={s === 4}
        delay={0.3}
      />

      {/* run it every load and keep the results */}
      <Table
        x={70}
        y={200}
        label="reconciliation results, one row per load (illustrative)"
        columns={['day', 'source rows', 'target rows', 'source sum', 'target sum', 'status']}
        colW={[140, 150, 150, 150, 150, 120]}
        rowH={58}
        rows={[
          ['12-16', 6, 6, 702, 702, 'ok'],
          ['12-17', 5, 5, 590, 590, 'ok'],
          ['12-18', 6, 6, 680, 645, 'ALERT'],
        ]}
        highlightRows={{ 2: 'danger' }}
        show={s === 5}
      />
      <Label x={MID} y={520} size="sm" tone="muted" wrap={820} show={s === 5} delay={0.8}>
        compare one closed day at a time: rows still arriving would make live numbers differ for no real reason
      </Label>

      {/* summary */}
      <Table
        x={80}
        y={200}
        columns={['check', 'catches']}
        colW={[400, 440]}
        rowH={70}
        rows={[
          ['row count', 'whole batches lost or doubled'],
          ['checksum (SUM, row hashes)', 'lost, doubled or changed values'],
          ['distinct key count', 'duplicates hiding a missing row'],
          ['key comparison', 'exactly which rows differ'],
        ]}
        highlightRows={{ 1: 'success' }}
        show={s === 6}
      />
    </>
  );
}

export default defineChapter({
  title: 'Source vs target',
  steps: [
    { caption: 'Yesterday\'s orders were copied from the app database (the **source**) into the warehouse (the **target**). The load finished with no errors. **Reconciliation** asks: does the target really match the source?', duration: 10000 },
    { caption: 'First check: run `COUNT(*)` on both sides for the same day. Source 6, target 6. The **row count** matches.', duration: 7500 },
    {
      caption: 'Second check: a **checksum**, one number computed from all the values. Here it is `SUM(amount)`: 680 in the source, 645 in the target. The data is not the same.',
      duration: 10000,
      checkpoint: {
        prompt: 'Both sides have 6 rows. If we also compare SUM(amount), what will we see?',
        options: ['The sums must match, because the counts match', 'The sums can differ: equal counts do not mean equal rows', 'Sums cannot be compared across two systems'],
        answer: 1,
        explanation: 'A missing row and a doubled row cancel out in the count, but not in the sum.',
      },
    },
    { caption: 'Why: order 4 never arrived, and order 2 was loaded twice, so the count stayed at 6. `COUNT(DISTINCT id)` exposes it too: 6 keys in the source, only 5 in the target.', duration: 11000 },
    { caption: 'Once a number disagrees, compare the keys themselves. A set difference finds the missing id; counting each id finds the doubled one.', duration: 9500 },
    { caption: 'In a real pipeline these checks run after every load, one closed day or partition at a time. Each result is stored, and a mismatch raises an alert instead of passing silently.', duration: 10000 },
    { caption: 'The interview answer: run the same aggregates on source and target for the same window: row count, a checksum, distinct keys. If any differ, compare keys to find the exact rows.', duration: 10000 },
  ],
  Scene,
});
