'use client';
import { Box, CodeBlock, Label, SceneTitle, Table, Travel, defineChapter, useLessonClock } from '@/lesson';

// Roles: accent = the student being compared, info = a pair that exists, success = the answer, danger = pairs that should not be there.
const QUERY = `SELECT a.name AS one, b.name AS two,
  ABS(a.sat - b.sat) AS diff
FROM students a
JOIN students b ON a.id < b.id
ORDER BY diff, one, two
LIMIT 1;`;

const S = [
  ['Asha', 1480],
  ['Ben', 1310],
  ['Cara', 1400],
  ['Dev', 1250],
  ['Eli', 1350],
] as const;
const RH = 54;
const TY = 354;
const rowY = (i: number) => TY + RH * (i + 1) + RH / 2;
const colX = (j: number) => 460 + j * 112;
const PAIRS = S.flatMap((_, i) => S.map((_, j) => ({ i, j, diff: Math.abs(S[i]![1] - S[j]![1]) })));
/** Step and moment at which a student's comparisons run: Asha alone in step 3, the others in step 4. */
const RUN = [{ step: 3, delay: 0.3, dur: 2.6 }, { step: 4, delay: 0.3, dur: 1.2 }, { step: 4, delay: 1.5, dur: 1 }, { step: 4, delay: 2.5, dur: 0.8 }];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const best = (i: number, j: number) => i === 1 && j === 4;
  const note = c.pick<string>({
    0: 'Goal: the two scores with the smallest difference',
    1: 'Row = student a, column = student b',
    2: 'a.id < b.id leaves 10 pairs, each one once',
    3: 'Asha against Ben, Cara, Dev and Eli',
    4: 'All 10 differences are ready',
    5: 'Smallest difference: 40',
    6: 'No condition: every student meets themselves, and 0 always wins',
    7: 'Ben 1310 and Eli 1350: only 40 apart',
  });

  return (
    <>
      <SceneTitle>The two closest scores</SceneTitle>
      <CodeBlock x={40} y={86} w={800} lineH={32} lang="sql" code={QUERY} focus highlight={c.pick<number[]>({ 0: [], 1: [3, 4], 2: [4], 3: [2], 5: [5, 6], 6: [4], 7: [1, 6] })} highlightTone={s === 6 ? 'danger' : 'accent'} />

      <Table columns={['id', 'name', 'sat']} rows={S.map((r, i) => [i + 1, r[0], r[1]])} x={40} y={TY} rowH={RH} colW={[60, 110, 110]} highlightRows={s === 3 ? { 0: 'accent' } : s === 7 ? { 1: 'success', 4: 'success' } : {}} />

      {S.map((r, j) => (
        <Label key={r[0]} x={colX(j)} y={TY + RH / 2} size="sm" mono weight={650} tone={s === 7 && j === 4 ? 'success' : 'muted'} show={c.at(1)} delay={s === 1 ? 0.2 + j * 0.12 : 0}>
          {r[0]}
        </Label>
      ))}
      {PAIRS.map(({ i, j, diff }) => {
        const real = i < j;
        const shown = s === 1 || s === 6 || (s >= 2 && real);
        const win = best(i, j) && (s === 5 || s === 7);
        const self = s === 6 && i === j;
        const run = RUN[i];
        const valueShown = real ? s >= run!.step : s === 6;
        const valueDelay = real ? (s === run!.step ? run!.delay + (run!.dur * (colX(j) - 265)) / (colX(4) - 265) : 0) : i === j ? 0.5 : 1.1;
        return (
          <g key={`${i}${j}`} opacity={(s === 5 || s === 7) && !win ? 0.35 : 1}>
            <Box x={colX(j)} y={rowY(i)} w={98} h={42} tone={win ? 'success' : self ? 'danger' : real && s >= 2 ? 'info' : 'faint'} fill={win || self ? 'soft' : 'surface'} show={shown} glow={win && s === 5} glowTone="success" />
            <Label x={colX(j)} y={rowY(i)} size="sm" mono weight={win || self ? 750 : 550} tone={win ? 'success' : self ? 'danger' : real ? 'ink' : 'muted'} show={valueShown} delay={valueDelay}>
              {String(diff)}
            </Label>
          </g>
        );
      })}
      {RUN.map((r, i) => (s === r.step ? <Travel key={i} path={[[265, rowY(i)], [colX(4), rowY(i)]]} label={String(S[i]![1])} tone="accent" delay={r.delay} duration={r.dur} absorb /> : null))}

      <Label key={s} x={40} y={712} anchor="start" size="sm" weight={650} tone={s === 6 ? 'danger' : s === 5 || s === 7 ? 'success' : 'accent'} wrap={920} delay={s === 3 ? 0.4 : s === 4 ? 3.4 : 0.4}>
        {note}
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Find the two students with the closest test scores',
  steps: [
    { caption: 'Five students and their test scores. Which **two** students have the closest scores?' },
    { caption: 'Comparing rows of the same table needs a **self-join**: the table is joined to itself. One copy is called `a`, the other `b`. That allows 25 combinations.' },
    {
      caption: '`a.id < b.id` keeps only the combinations above the diagonal. Nobody meets themselves, and each pair appears **once**: 10 pairs.',
      duration: 8500,
    },
    { caption: 'For each pair, subtract the scores. `ABS` removes a minus sign, because only the distance matters. Asha’s closest is Cara, 80 away.', duration: 8000 },
    { caption: 'Ben, Cara and Dev are compared with the students after them. Now every pair has its difference.', duration: 7500 },
    {
      caption: '`ORDER BY diff` puts the smallest difference first and `LIMIT 1` keeps that one row: Ben and Eli, **40** apart.',
      duration: 8500,
      checkpoint: {
        prompt: 'Which pair has the smallest difference?',
        options: ['Cara and Eli', 'Ben and Eli', 'Ben and Dev'],
        answer: 1,
        explanation: 'Ben and Eli differ by 40. Cara and Eli differ by 50, Ben and Dev by 60.',
      },
    },
    { caption: 'The common mistake is to join without the condition. Then the diagonal is included: Asha paired with Asha has a difference of **0**, which always wins.', duration: 9000 },
    { caption: 'The result: Ben, Eli, 40. Say it as: *self-join with a.id less than b.id, take the absolute difference, sort, keep the first*.' },
  ],
  Scene,
});
