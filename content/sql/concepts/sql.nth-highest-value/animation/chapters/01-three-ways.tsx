'use client';
import { Cells, CodeBlock, Label, SceneTitle, cellX, defineChapter, useLessonClock, type Tone } from '@/lesson';

const SAL = [6000, 5000, 5000, 4000, 3000, 2000];
const WHO = ['Di', 'Ben', 'Fay', 'Cy', 'Ana', 'Eve'];
const DR = [1, 2, 2, 3, 4, 5];
const DISTINCT = [6000, 5000, 4000, 3000, 2000];
const DISTINCT_KEYS = ['Di', 'Ben', 'Cy', 'Ana', 'Eve'];

const CODE: Record<number, string> = {
  0: 'SELECT name, salary\nFROM employees\nORDER BY salary DESC;',
  1: 'SELECT DISTINCT salary\nFROM (SELECT salary,\n        DENSE_RANK() OVER (ORDER BY salary DESC) AS dr\n      FROM employees) AS ranked\nWHERE dr = 2;',
  2: 'SELECT MAX(salary)\nFROM employees\nWHERE salary < (SELECT MAX(salary) FROM employees);',
  3: 'SELECT DISTINCT salary\nFROM employees\nORDER BY salary DESC\nLIMIT 1 OFFSET 1;',
  4: '-- third highest, but DISTINCT forgotten\nSELECT salary\nFROM employees\nORDER BY salary DESC\nLIMIT 1 OFFSET 2;',
  5: '-- only HR rows: one salary, no second\nSELECT MAX(salary) ...        -- one row: NULL\nSELECT DISTINCT ... OFFSET 1  -- no rows',
};
const HL: Record<number, number[]> = { 1: [3, 5], 2: [3], 3: [1, 4], 4: [2, 5], 5: [] };

const CX = 140;
const CELL = 104;
const GAP = 16;
const CY = 500;
const X = (i: number) => cellX(CX, i, CELL, GAP);

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const distinct = s === 3;
  const values = distinct ? DISTINCT : SAL;
  const keys = distinct ? DISTINCT_KEYS : WHO;

  const hl: Record<number, Tone> = {};
  let dim: number[] = [];
  if (s === 0) {
    hl[0] = 'muted';
    hl[1] = 'accent';
  }
  if (s === 1) {
    hl[1] = 'success';
    hl[2] = 'success';
  }
  if (s === 2) {
    hl[0] = 'danger';
    hl[1] = 'success';
    dim = [];
  }
  if (s === 3) {
    hl[0] = 'muted';
    hl[1] = 'success';
  }
  if (s === 4) {
    hl[2] = 'danger';
    hl[3] = 'success';
    dim = [0, 1];
  }
  if (s === 5) dim = [0, 1, 2, 3, 4, 5];

  return (
    <>
      <SceneTitle sub="the Nth highest is the Nth DIFFERENT value">Second highest, three ways</SceneTitle>

      <CodeBlock key={s} x={40} y={140} w={920} lineH={36} lang="sql" code={CODE[s]!} highlight={HL[s] ?? []} highlightTone={s === 4 ? 'danger' : 'accent'} />

      <Cells x={CX} y={CY} cell={CELL} gap={GAP} values={values} keys={keys} highlight={hl} dim={dim} indices={false} label={distinct ? 'DISTINCT salaries, high to low' : 'salaries, high to low'} />
      {values.map((_, i) => (
        <Label key={keys[i]} x={X(i)} y={CY + 88} size="sm" tone="muted" show={!distinct}>
          {WHO[i]!}
        </Label>
      ))}

      {/* way 1: dense rank under each cell */}
      {SAL.map((_, i) => (
        <Label key={`dr${i}`} x={X(i)} y={CY + 130} size="sm" mono weight={650} tone={DR[i] === 2 ? 'success' : 'muted'} show={s === 1} delay={0.3 + i * 0.1}>
          {`dr ${DR[i]}`}
        </Label>
      ))}
      <Label x={500} y={CY + 180} size="sm" tone="success" weight={620} show={s === 1} delay={1}>
        dr = 2 keeps Ben and Fay: DISTINCT leaves one 5000
      </Label>

      {/* way 2: max below the max */}
      <Label x={X(0)} y={CY + 130} size="sm" mono tone="danger" weight={650} show={s === 2} delay={0.3}>
        inner MAX
      </Label>
      <Label x={500} y={CY + 180} size="sm" tone="success" weight={620} wrap={760} show={s === 2} delay={0.8}>
        outer MAX over salaries below 6000 = 5000 (each extra N needs another nesting level)
      </Label>

      {/* way 3: skip / take */}
      <Label x={X(0)} y={CY + 88} size="sm" mono tone="muted" weight={650} show={s === 3} delay={0.4}>
        skip 1
      </Label>
      <Label x={X(1)} y={CY + 88} size="sm" mono tone="success" weight={650} show={s === 3} delay={0.7}>
        take 1
      </Label>
      <Label x={500} y={CY + 170} size="sm" tone="success" weight={620} wrap={760} show={s === 3} delay={1}>
        DISTINCT first, then OFFSET N-1 skips N-1 different values
      </Label>

      {/* trap */}
      {[0, 1].map((i) => (
        <Label key={`skip${i}`} x={X(i)} y={CY + 130} size="sm" mono tone="muted" show={s === 4} delay={0.3 + i * 0.2}>
          skip
        </Label>
      ))}
      <Label x={X(2)} y={CY + 130} size="sm" mono tone="danger" weight={650} show={s === 4} delay={0.8}>
        taken
      </Label>
      <Label x={X(3)} y={CY + 130} size="sm" mono tone="success" weight={650} show={s === 4} delay={1}>
        wanted
      </Label>
      <Label x={500} y={CY + 180} size="sm" tone="danger" weight={620} wrap={760} show={s === 4} delay={1.2}>
        OFFSET skips rows, not values: the duplicate 5000 takes a row
      </Label>

      <Label x={500} y={CY + 140} size="sm" tone="warning" weight={620} wrap={760} show={s === 5}>
        no second value (HR has one employee): MAX returns one row with NULL, the other two return no rows
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Three ways to the second highest',
  steps: [
    { caption: 'Salaries from high to low: 6000, 5000, 5000, 4000, 3000, 2000. The **second-highest** salary is the second **different** value: **5000**. Duplicates must not count twice.', duration: 8500 },
    { caption: '**Way 1: DENSE_RANK.** Ties share a number with no gaps, so the second different value is exactly `dr = 2`. `DISTINCT` keeps one copy, since Ben and Fay both rank 2. Works for any N, and per group with `PARTITION BY`.', duration: 11000 },
    { caption: '**Way 2: MAX below the MAX.** The inner query finds the highest, 6000. The outer query takes the largest salary **below** it: 5000. Short, no window function, but only handy for the second.', duration: 10000 },
    { caption: '**Way 3: sort, skip, take.** `DISTINCT` first removes the duplicate 5000, then `ORDER BY salary DESC` sorts, `OFFSET 1` skips one value and `LIMIT 1` keeps the next: 5000.', duration: 10000 },
    {
      caption: 'The trap: forget `DISTINCT` and ask for the **third** highest with `OFFSET 2`. OFFSET skips **rows**, so it lands on the duplicate **5000** instead of 4000. `ROW_NUMBER() = 3` makes the same mistake.',
      duration: 11000,
      checkpoint: {
        prompt: 'Without DISTINCT, what does ORDER BY salary DESC LIMIT 1 OFFSET 2 return on 6000, 5000, 5000, 4000, 3000, 2000?',
        options: ['4000', '5000', 'no rows'],
        answer: 1,
        explanation: 'OFFSET 2 skips two rows (6000 and the first 5000) and takes the next row, the second 5000. The third different salary, 4000, needs DISTINCT.',
      },
    },
    { caption: 'If the value does not exist, the ways differ: MAX returns **one row with NULL**, the other two return **no rows**. Interview line: the Nth highest is the Nth **distinct** value; DENSE_RANK = N is the general answer.', duration: 11000 },
  ],
  Scene,
});
