'use client';
import { CodeBlock, Label, SceneTitle, Table, Travel, defineChapter, useLessonClock, type Tone } from '@/lesson';

// Roles: Acme = info, Bolt = accent, success = the middle row(s), danger = the trap.
const QUERY = `SELECT company, ROUND(AVG(salary)) AS median
FROM (SELECT company, salary,
    ROW_NUMBER() OVER (
      PARTITION BY company ORDER BY salary) AS rn,
    COUNT(*) OVER (PARTITION BY company) AS cnt
  FROM employees) AS numbered
WHERE rn IN ((cnt + 1) / 2, (cnt + 2) / 2)
GROUP BY company
ORDER BY company;`;

type Emp = readonly [name: string, company: string, salary: number];
const STORED: Emp[] = [
  ['Ana', 'Acme', 6000],
  ['Ben', 'Bolt', 4000],
  ['Cara', 'Acme', 20000],
  ['Dev', 'Acme', 3000],
  ['Eli', 'Bolt', 9000],
  ['Fay', 'Acme', 5000],
  ['Gil', 'Bolt', 4000],
];
const SORTED = ['Dev', 'Fay', 'Ana', 'Cara', 'Ben', 'Gil', 'Eli'].map((n) => STORED.find((e) => e[0] === n)!);
const RN = [1, 2, 3, 4, 1, 2, 3];
const RANK = [1, 2, 3, 4, 1, 1, 3];
const CNT = [4, 4, 4, 4, 3, 3, 3];
const MIDDLE = [1, 2, 5];
const TONE: Record<string, Tone> = { Acme: 'info', Bolt: 'accent' };

const TX = 40;
const TY = 406;
const RH = 41;
const rowY = (i: number) => TY + RH * (i + 1) + RH / 2;
const PX = 480;
const MY = TY + RH * 4 + 14;
const midY = (i: number) => MY + RH * (i + 1) + RH / 2;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const trap = s === 7;
  const rows = s === 0 ? STORED : SORTED;
  const tint: Record<number, Tone> = {};
  rows.forEach((e, i) => {
    if (c.during(1, 4)) tint[i] = TONE[e[1]]!;
    if ((c.during(5, 6) || s === 8) && MIDDLE.includes(i)) tint[i] = 'success';
    if (trap && i >= 4) tint[i] = 'danger';
  });
  const dim = c.during(5, 6) || s === 8 ? [0, 3, 4, 6] : trap ? [0, 1, 2, 3] : [];
  const nums = trap ? RANK : RN;

  return (
    <>
      <SceneTitle>Median salary per company</SceneTitle>
      <CodeBlock x={40} y={86} w={750} lineH={29} lang="sql" code={QUERY} focus highlight={c.pick<number[]>({ 0: [], 1: [4], 2: [3, 4], 3: [5], 4: [7], 6: [1, 8], 7: [3], 8: [] })} highlightTone={trap ? 'danger' : 'accent'} />

      <Table label={s === 0 ? 'employees' : 'numbered'} columns={['company', 'salary', ...(s >= 2 ? [trap ? 'rank' : 'rn'] : []), ...(s >= 3 ? ['cnt'] : [])]} rows={rows.map((e) => [e[1], e[2], ...(s >= 2 ? [''] : []), ...(s >= 3 ? [''] : [])])} rowKeys={rows.map((e) => e[0])} x={TX} y={TY} rowH={RH} colW={[115, 110, 75, 75]} highlightRows={tint} dimRows={dim} />
      {nums.map((n, i) => (
        <Label key={`${trap ? 'k' : 'r'}${i}`} x={TX + 239} y={rowY(i)} anchor="start" size="sm" mono weight={700} tone={trap && i >= 4 ? 'danger' : 'ink'} opacity={dim.includes(i) ? 0.3 : 1} show={s >= 2} delay={s === 2 ? 0.4 + (i % 4) * 0.4 : trap ? 0.3 : 0}>
          {String(n)}
        </Label>
      ))}
      {CNT.map((n, i) => (
        <Label key={`c${i}`} x={TX + 314} y={rowY(i)} anchor="start" size="sm" mono opacity={dim.includes(i) ? 0.3 : 1} show={s >= 3} delay={s === 3 ? 0.5 : 0}>
          {String(n)}
        </Label>
      ))}

      <Table label="positions to keep" columns={['company', '(cnt+1)/2', '(cnt+2)/2']} rows={[['Acme', '', ''], ['Bolt', '', '']]} x={PX} y={TY} rowH={RH} colW={[120, 160, 160]} highlightRows={c.during(4, 5) ? { 0: 'info', 1: 'accent' } : {}} show={s >= 4} />
      {[
        ['5/2 = 2', '6/2 = 3'],
        ['4/2 = 2', '5/2 = 2'],
      ].map((r, i) =>
        r.map((v, k) => (
          <Label key={`${i}${k}`} x={PX + 134 + k * 160} y={rowY(i)} anchor="start" size="sm" mono weight={650} show={s >= 4} delay={s === 4 ? 0.6 + (i * 2 + k) * 0.5 : 0}>
            {v}
          </Label>
        )),
      )}

      <Table label="median" columns={['company', 'median']} rows={trap ? [['Acme', '']] : [['Acme', ''], ['Bolt', '']]} rowKeys={trap ? ['Acme'] : ['Acme', 'Bolt']} x={PX} y={MY + 24} rowH={RH} colW={[120, 130]} show={s >= 6} />
      <Label x={PX + 134} y={midY(0) + 24} anchor="start" size="sm" mono weight={700} tone="success" show={s >= 6} delay={s === 6 ? 1.6 : 0}>
        5500
      </Label>
      <Label x={PX + 134} y={midY(1) + 24} anchor="start" size="sm" mono weight={700} tone="success" show={s === 6 || s === 8} delay={s === 6 ? 2 : 0}>
        4000
      </Label>
      {s === 6 && MIDDLE.map((r, i) => <Travel key={r} path={[[TX + 165, rowY(r)], [PX + 165, midY(i === 2 ? 1 : 0) + 24]]} label={String(SORTED[r]![2])} tone="success" delay={0.3 + (i === 2 ? 0.4 : 0)} duration={1.1} absorb />)}
      <Label x={PX + 280} y={midY(0) + 24} anchor="start" size="sm" weight={650} tone="danger" wrap={230} show={trap} delay={0.8}>
        No Bolt row has position 2
      </Label>

      <Label key={`n${s}`} x={PX} y={rowY(2)} anchor="start" size="sm" weight={600} tone="muted" wrap={460} show={s <= 3}>
        {c.pick<string>({ 0: 'Median: the middle salary, or the average of the two middle ones', 1: 'Sorted from low to high inside each company', 2: 'Two equal salaries still get different numbers', 3: 'Acme has 4 salaries, Bolt has 3' })}
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Number the salaries and keep the middle',
  steps: [
    { caption: 'Seven salaries in two companies. The **median** is the middle value of a sorted list. With an even number of values, it is the average of the two middle ones.' },
    { caption: 'First, `PARTITION BY company` separates the companies, and `ORDER BY salary` sorts each one from low to high.' },
    { caption: '`ROW_NUMBER` gives each salary its position: 1, 2, 3 and so on. It starts again at 1 for Bolt.' },
    { caption: '`COUNT(*) OVER` writes the number of salaries in the company, `cnt`, on **every** row. No rows are merged.' },
    {
      caption: 'Two formulas find the middle. Dividing whole numbers drops the fraction, so 5 / 2 is 2. Acme needs positions **2 and 3**. Bolt gets **2** twice.',
      duration: 10500,
      checkpoint: {
        prompt: 'Bolt has 3 salaries. What do `(3 + 1) / 2` and `(3 + 2) / 2` give, when the fraction is dropped?',
        options: ['1 and 2', '2 and 2', '2 and 3'],
        answer: 1,
        explanation: '4 / 2 is 2, and 5 / 2 is 2.5, which becomes 2. With an odd count there is one middle row.',
      },
    },
    { caption: '`WHERE` keeps only the rows in those positions: two for Acme and one for Bolt.' },
    { caption: '`AVG` finishes the job. Acme is (5000 + 6000) / 2 = **5500**. Bolt has a single middle value, **4000**. The 20000 at Acme has no effect.', duration: 9500 },
    { caption: 'With `RANK` instead, Bolt\'s two equal salaries both get 1, and the next one gets 3. No row has position 2, so **Bolt disappears**.', duration: 9500 },
    { caption: 'So use `ROW_NUMBER`. Say it as: *number the salaries per company, keep the one or two middle positions, and average them*.' },
  ],
  Scene,
});
