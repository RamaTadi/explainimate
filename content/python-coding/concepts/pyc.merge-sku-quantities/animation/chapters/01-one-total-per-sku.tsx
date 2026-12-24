'use client';
import { Box, CodeBlock, Label, SceneTitle, Table, Travel, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones: record being read accent · running totals info · final records success · lost quantity danger
 */

const CODE = 'def merge_stock(list_a, list_b):\n    totals = defaultdict(int)\n    for row in list_a + list_b:\n        totals[row["sku"]] += row["qty"]\n    return [{"sku": s, "qty": q}\n            for s, q in totals.items()]';
const A: [string, number][] = [['P1', 5], ['P2', 3], ['P1', 2]];
const B: [string, number][] = [['P2', 6], ['P3', 4]];
const ALL = [...A, ...B];
const SKUS = ['P1', 'P2', 'P3'];
/** Totals after each step. */
const TOT: Record<number, number[]> = { 0: [], 1: [], 2: [5], 3: [5, 3], 4: [7, 3], 5: [7, 9], 6: [7, 9, 4] };
const SUM = ['', '', '0 + 5 = 5', '0 + 3 = 3', '5 + 2 = 7', '3 + 6 = 9', '0 + 4 = 4'];
const LX = 60;
const CW = [95, 85];
const RH = 40;
const AY = 408;
const BY = 622;
const rowY = (i: number) => (i < 3 ? AY + RH * (i + 1.5) : BY + RH * (i - 3 + 1.5));
const TX = 500;
const ty = (k: number) => 470 + k * 84;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const i = s - 2;
  const running = c.during(2, 6);
  const trap = s === 8;
  const end = s === 7 || s >= 9;
  const tot = c.pick(TOT);
  const sku = ALL[i]?.[0] ?? '';
  const slot = SKUS.indexOf(sku);
  const hl = (from: number, n: number): Record<number, Tone> => {
    const o: Record<number, Tone> = {};
    if (running && i >= from && i < from + n) o[i - from] = 'accent';
    if (trap && from === 0) {
      o[0] = 'danger';
      o[2] = 'accent';
    }
    return o;
  };
  const past = (from: number, n: number) => (running ? Array.from({ length: n }, (_, k) => k).filter((k) => k + from < i) : []);

  return (
    <>
      <SceneTitle sub="one record per product code (SKU), quantities added">Merge two stock lists</SceneTitle>
      <CodeBlock x={40} y={125} w={650} lineH={34} code={CODE} focus highlight={c.pick<number[]>({ 0: [], 1: [2], 2: [3, 4], 7: [5, 6], 8: [], 9: [] })} />

      <Table label="list_a" columns={['sku', 'qty']} colW={CW} rowH={RH} x={LX} y={AY} rows={A} highlightRows={hl(0, 3)} dimRows={past(0, 3)} />
      <Table label="list_b" columns={['sku', 'qty']} colW={CW} rowH={RH} x={LX} y={BY} rows={B} highlightRows={hl(3, 2)} dimRows={trap ? [0, 1] : past(3, 2)} />

      <Label x={TX - 60} y={405} anchor="start" size="sm" mono tone="muted" show={s >= 1}>{trap ? '{r["sku"]: r["qty"] for r in list_a}' : end ? 'result' : 'totals'}</Label>
      {!trap && SKUS.map((k, n) => {
        const v = tot[n];
        const hit = running && slot === n;
        const before = TOT[s - 1]?.[n];
        const fresh = hit && (s === 2 || s === 3 || s === 6);
        return (
          <g key={k}>
            <Box x={TX} y={ty(n)} w={110} h={62} label={k} mono labelSize="md" tone={end ? 'success' : hit ? 'accent' : 'info'} fill="surface" show={v !== undefined} delay={fresh ? 1.3 : 0} />
            <Box key={`old${s}`} x={TX + 125} y={ty(n)} w={110} h={62} label={String(before ?? '')} mono labelSize="md" tone="info" fill="soft" from="none" show={hit && before !== undefined} />
            <Box key={`bg${v}`} x={TX + 125} y={ty(n)} w={110} h={62} tone="muted" show={v !== undefined} delay={hit ? 1.5 : 0} />
            <Box key={`v${v}`} x={TX + 125} y={ty(n)} w={110} h={62} label={String(v ?? '')} mono labelSize="md" tone={end ? 'success' : hit ? 'accent' : 'info'} fill="soft" show={v !== undefined} delay={hit ? 1.5 : 0} />
          </g>
        );
      })}
      {running && <Travel key={`t${s}`} path={[[LX + 115, rowY(i)], [TX + 125, ty(slot)]]} label={`+${ALL[i]?.[1]}`} tone="accent" delay={0.4} duration={1.1} absorb />}
      <Label key={`s${s}`} x={TX + 205} y={ty(Math.max(0, slot))} anchor="start" size="sm" mono tone="accent" weight={650} show={running} delay={1.6}>{SUM[s] ?? ''}</Label>
      <Label x={TX - 60} y={490} anchor="start" size="sm" tone="muted" wrap={450} show={s === 1} delay={0.4}>empty for now; a new key starts at 0</Label>

      {trap && (
        <g>
          <Box x={TX} y={ty(0)} w={110} h={62} label="P1" mono tone="danger" delay={0.9} />
          <Box x={TX + 125} y={ty(0)} w={110} h={62} label="2" mono tone="danger" fill="soft" delay={1.9} />
          <Box x={TX} y={ty(1)} w={110} h={62} label="P2" mono tone="muted" delay={1.1} />
          <Box x={TX + 125} y={ty(1)} w={110} h={62} label="3" mono tone="muted" delay={1.1} />
          <Travel path={[[LX + 115, rowY(0)], [TX + 125, ty(0)], [TX + 125, ty(0)]]} label="5" tone="danger" delay={0.2} duration={1.2} absorb />
          <Travel path={[[LX + 115, rowY(2)], [TX + 125, ty(0)]]} label="2" tone="accent" delay={1.1} duration={0.8} absorb />
          <Label x={TX + 205} y={ty(0)} anchor="start" size="sm" tone="danger" weight={650} wrap={270} delay={2.1}>2 replaced 5: five units are gone</Label>
        </g>
      )}
      <Label x={TX + 215} y={ty(1)} anchor="start" size="sm" tone="success" weight={650} wrap={275} show={end} delay={0.4}>5 records in, 3 out</Label>
      <Label x={TX + 215} y={ty(2)} anchor="start" size="sm" tone="muted" wrap={275} show={s >= 9} delay={0.6}>one pass: O(n + m)</Label>
    </>
  );
}

export default defineChapter({
  title: 'Merge two stock lists and add up the quantities',
  steps: [
    { caption: 'Two lists of stock records. A **SKU** (stock keeping unit) is a product code. We want one record per SKU with all quantities added. P1 even appears twice in the same list.', duration: 9500 },
    { caption: 'Keep a dictionary `totals`: SKU → quantity so far. A `defaultdict(int)` gives every new key the value **0**, so we can add to it straight away.', duration: 8500 },
    { caption: 'Read the records one by one. P1 is new, so its total starts at 0. Add 5.', duration: 6500 },
    { caption: 'P2 is new as well. Add 3.', duration: 5000 },
    {
      caption: 'P1 again. Its total is 5, and `+=` adds 2 on top: **7**.',
      duration: 6500,
      checkpoint: {
        prompt: 'totals holds P1: 5 and P2: 3. The next record is P1 with quantity 2. What happens?',
        options: ['P1 becomes 2', 'P1 becomes 7', 'A second P1 entry is added'],
        answer: 1,
        explanation: 'A dictionary has one entry per key, and += adds to the value already there: 5 + 2 = 7.',
      },
    },
    { caption: '`list_a + list_b` is one long list, so the loop simply continues with list B. P2 goes from 3 to **9**.', duration: 7000 },
    { caption: 'P3 exists only in list B. No special case is needed: it starts at 0 and gets 4.', duration: 6500 },
    { caption: 'Turn each total back into a record. Five records became three.', duration: 5500 },
    { caption: 'A trap: turning a list into a dictionary **directly**. A repeated key overwrites the earlier value, so the 5 of P1 disappears without any error.', duration: 9500 },
    { caption: 'In the interview: **one pass**, one running total per SKU. For lists of n and m records that is O(n + m), and repeats need no extra code.' },
  ],
  Scene,
});
