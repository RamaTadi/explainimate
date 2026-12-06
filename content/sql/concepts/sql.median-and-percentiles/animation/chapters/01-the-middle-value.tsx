'use client';
import { Cells, CodeBlock, Label, Pointer, SceneTitle, Table, cellX, defineChapter, useLessonClock, type Tone } from '@/lesson';

const SAL = [2000, 3000, 4000, 5000, 5000, 6000];
const KEYS = ['Eve', 'Ana', 'Cy', 'Ben', 'Fay', 'Di'];

const CODE: Record<number, string> = {
  0: 'SELECT AVG(salary)\nFROM employees;\n-- 4166.67',
  1: 'SELECT AVG(salary)\nFROM employees;\n-- 4166.67',
  2: 'SELECT PERCENTILE_CONT(0.5) WITHIN GROUP (ORDER BY salary)\nFROM employees;\n-- 4500',
  3: 'SELECT PERCENTILE_DISC(0.5) WITHIN GROUP (ORDER BY salary)\nFROM employees;\n-- 4000',
  4: 'SELECT PERCENTILE_CONT(0.9) WITHIN GROUP (ORDER BY salary)\nFROM employees;\n-- 5500',
  5: 'SELECT dept,\n       PERCENTILE_CONT(0.5) WITHIN GROUP (ORDER BY salary)\nFROM employees\nGROUP BY dept;',
};

const CX = 140;
const CELL = 104;
const GAP = 16;
const CY = 470;
const X = (i: number) => cellX(CX, i, CELL, GAP);
const posX = (p: number) => X(0) + p * (CELL + GAP);

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const hl: Record<number, Tone> = {};
  if (s === 1 || s === 2) {
    hl[2] = 'accent';
    hl[3] = 'accent';
  }
  if (s === 3) {
    hl[0] = 'info';
    hl[1] = 'info';
    hl[2] = 'success';
  }
  if (s === 4) {
    hl[4] = 'accent';
    hl[5] = 'accent';
  }
  const pointerPos = s === 1 || s === 2 ? 2.5 : s === 3 ? 2 : s === 4 ? 4.5 : null;
  const pointerLabel = s === 1 ? 'middle' : s === 2 ? 'position 2.5 → 4500' : s === 3 ? '4000' : s === 4 ? 'position 4.5 → 5500' : '';

  return (
    <>
      <SceneTitle sub="the middle of the sorted values">Median and percentiles</SceneTitle>

      <CodeBlock key={s === 1 ? 0 : s} x={40} y={140} w={920} lineH={36} lang="sql" code={CODE[s]!} highlight={s >= 2 && s <= 4 ? [1] : s === 5 ? [2, 4] : []} />

      <Cells x={CX} y={CY} cell={CELL} gap={GAP} values={SAL} keys={KEYS} highlight={hl} indices={s >= 2 && s <= 4} label="salaries, sorted (positions counted from 0)" show={s <= 4} />

      {pointerPos !== null && (
        <Pointer key={`${s}`} x={posX(pointerPos)} y={CY + (s >= 2 ? 86 : 58)} dir="up" tone={s === 3 ? 'success' : 'accent'} label={pointerLabel} />
      )}

      <Label x={500} y={CY + 200} size="sm" tone="muted" wrap={820} show={s === 0}>
        average = 25000 / 6 = 4166.67. Where is the middle?
      </Label>
      <Label x={500} y={CY + 200} size="sm" tone="accent" weight={620} wrap={820} show={s === 1} delay={0.4}>
        six values: two middles. Median = (4000 + 5000) / 2 = 4500
      </Label>
      <Label x={500} y={CY + 255} size="sm" tone="muted" wrap={820} show={s === 1} delay={0.9}>
        if Di earned 60000, the average jumps to 13166.67; the median stays 4500
      </Label>
      <Label x={500} y={CY + 220} size="sm" tone="accent" weight={620} wrap={820} show={s === 2} delay={0.5}>
        CONT interpolates: position 0.5 × (6 - 1) = 2.5, halfway between 4000 and 5000
      </Label>
      <Label x={500} y={CY + 220} size="sm" tone="success" weight={620} wrap={820} show={s === 3} delay={0.5}>
        DISC returns a real value: the first whose share of rows reaches 0.5 (3 of 6)
      </Label>
      <Label x={500} y={CY + 220} size="sm" tone="accent" weight={620} wrap={820} show={s === 4} delay={0.5}>
        0.9 × 5 = 4.5: halfway between 5000 and 6000
      </Label>

      <Table x={40} y={420} label="result (temporary)" columns={['dept', 'median']} colW={[120, 140]} rows={[['HR', 2000], ['IT', 5500], ['Sales', 4000]]} rowKeys={['HR', 'IT', 'Sales']} highlightCols={{ 1: 'accent' }} show={s === 5} delay={0.3} />
      <Label x={380} y={480} anchor="start" size="sm" tone="muted" wrap={560} show={s === 5} delay={0.6}>
        IT has 5000 and 6000: two middles, so 5500
      </Label>
      <Label x={380} y={580} anchor="start" size="sm" mono tone="danger" wrap={560} show={s === 5} delay={0.9}>
        ERROR: OVER is not supported for ordered-set aggregate percentile_cont
      </Label>
      <Label x={380} y={660} anchor="start" size="sm" tone="muted" wrap={560} show={s === 5} delay={1.1}>
        these are aggregates: for a median beside every row, group and join back
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'The middle value',
  steps: [
    { caption: 'Six salaries, sorted. The **average** is 4166.67. The **median** is the **middle** of the sorted values: half below, half above. There is no `MEDIAN()` in standard SQL.', duration: 8500 },
    { caption: 'Six values have **two middles**, 4000 and 5000, so the median is their average, **4500**. Unlike the average, it ignores how extreme the top value is.', duration: 9500 },
    { caption: '**`PERCENTILE_CONT(0.5) WITHIN GROUP (ORDER BY salary)`** computes it: sort, go to position 0.5 × (n - 1) = **2.5**, and **interpolate** between the two neighbours: 4500.', duration: 10500 },
    { caption: '**`PERCENTILE_DISC`** instead returns a value that **really exists**: the first one whose share of rows reaches 0.5. 4000 covers 3 of 6 rows, so the answer is 4000.', duration: 9500 },
    {
      caption: 'Other percentiles work the same way. The **90th percentile** sits at position 0.9 × 5 = 4.5, halfway between 5000 and 6000: **5500**.',
      duration: 9000,
      checkpoint: {
        prompt: 'What does PERCENTILE_CONT(0.9) WITHIN GROUP (ORDER BY salary) return for 2000, 3000, 4000, 5000, 5000, 6000?',
        options: ['6000', '5500', '5000'],
        answer: 1,
        explanation: 'Position 0.9 × (6 - 1) = 4.5, halfway between position 4 (5000) and position 5 (6000), so CONT interpolates to 5500.',
      },
    },
    { caption: 'They are **aggregates**, so `GROUP BY dept` gives a median per department. They do not work with `OVER`. Interview line: median = `PERCENTILE_CONT(0.5) WITHIN GROUP (ORDER BY x)`; DISC returns a real value.', duration: 11000 },
  ],
  Scene,
});
