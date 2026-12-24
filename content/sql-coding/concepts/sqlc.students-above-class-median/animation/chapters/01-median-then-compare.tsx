'use client';
import { Arrow, Box, CodeBlock, Label, SceneTitle, Table, Travel, defineChapter, useLessonClock, type Tone } from '@/lesson';

// Roles: class A = info, class B = warning, accent = the median, success = above it, danger = let in by the average.
const QUERY = `WITH medians AS (
  SELECT class, PERCENTILE_CONT(0.5)
    WITHIN GROUP (ORDER BY score) AS median
  FROM scores GROUP BY class
)
SELECT s.student, s.class, s.score
FROM scores s
JOIN medians m ON m.class = s.class
WHERE s.score > m.median
ORDER BY s.class, s.score DESC;`;

const SCORES = [
  ['Ana', 'A', 70],
  ['Ben', 'A', 64],
  ['Eli', 'B', 90],
  ['Cara', 'A', 10],
  ['Fay', 'B', 50],
  ['Dev', 'A', 60],
  ['Gil', 'B', 80],
] as const;
const RESULT = [
  ['Ana', 'A', 70],
  ['Ben', 'A', 64],
  ['Eli', 'B', 90],
] as const;

const TY = 412;
const RH = 38;
const rowY = (i: number) => TY + RH * (i + 1) + RH / 2;
const LANES = [
  { cls: 'A', y: 462, tone: 'info' as Tone, median: '62', average: '51', avgX: 595, seats: [['Cara', 10, 535], ['Dev', 60, 655], ['Ben', 64, 775], ['Ana', 70, 895]] as const },
  { cls: 'B', y: 622, tone: 'warning' as Tone, median: '80', average: '73.3', avgX: 655, seats: [['Fay', 50, 595], ['Gil', 80, 715], ['Eli', 90, 835]] as const },
];
const MED_X = 715;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const trap = s === 5;
  const final = s === 6;
  const tint: Record<number, Tone> = s === 1 ? Object.fromEntries(SCORES.map((r, i) => [i, r[1] === 'A' ? 'info' : 'warning'])) : {};
  const seatTone = (name: string, lane: Tone): Tone => {
    if (s === 4) return ['Ana', 'Ben', 'Eli'].includes(name) ? 'success' : 'faint';
    if (trap) return ['Dev', 'Gil'].includes(name) ? 'danger' : ['Ana', 'Ben', 'Eli'].includes(name) ? 'success' : 'faint';
    return lane;
  };

  return (
    <>
      <SceneTitle>{trap ? 'The trap: the average is not the median' : 'Above the class median'}</SceneTitle>
      <CodeBlock x={24} y={80} w={720} lineH={27} lang="sql" code={QUERY} focus highlight={c.pick<number[]>({ 0: [], 1: [3, 4], 2: [2, 3], 4: [8, 9], 5: [2], 6: [6, 10] })} highlightTone={trap ? 'danger' : 'accent'} />

      <Table key={final ? 'res' : 'src'} label={final ? 'result' : 'scores'} columns={['student', 'class', 'score']} rows={final ? RESULT : SCORES} x={24} y={TY} rowH={RH} colW={[110, 90, 90]} highlightRows={final ? { 0: 'success', 1: 'success', 2: 'success' } : tint} dimRows={c.during(2, 5) ? [0, 1, 2, 3, 4, 5, 6] : []} />

      {LANES.map((l) => (
        <Label key={l.cls} x={380} y={l.y} anchor="start" size="sm" weight={650} tone={l.tone} show={s >= 1 && !final}>
          {`class ${l.cls}`}
        </Label>
      ))}
      {LANES.flatMap((l, li) =>
          l.seats.map(([name, score, x], i) => (
            <Box key={name} x={x} y={l.y} w={100} h={64} label={String(score)} sub={name} mono labelSize="sm" tone={seatTone(name, l.tone)} fill={s >= 4 && seatTone(name, l.tone) !== 'faint' ? 'soft' : 'surface'} show={s >= 1 && !final} delay={s === 1 ? 1.4 + (li * 4 + i) * 0.15 : 0} />
          )),
      )}
      {s === 1 &&
        LANES.flatMap((l, li) =>
          l.seats.map(([name, score, x], i) => (
            <Travel key={`t${name}`} path={[[260, rowY(SCORES.findIndex((r) => r[0] === name))], [x, l.y]]} label={String(score)} tone={l.tone} delay={0.4 + (li * 4 + i) * 0.15} duration={1.1} absorb />
          )),
        )}

      {LANES.map((l, li) => {
        const on = s >= 2 + li && c.during(2, 4);
        return (
          <Arrow key={`m${l.cls}`} from={[MED_X, l.y + 78]} to={[MED_X, l.y + 38]} tone="accent" show={on} delay={s === 2 + li ? 0.5 : 0} />
        );
      })}
      {LANES.map((l, li) => (
        <Label key={`ml${l.cls}`} x={MED_X + 18} y={l.y + 66} anchor="start" size="sm" weight={700} tone="accent" show={s >= 2 + li && c.during(2, 4)} delay={s === 2 + li ? 0.9 : 0}>
          {l.cls === 'A' && s === 2 ? '(60 + 64) / 2 = 62' : `median ${l.median}`}
        </Label>
      ))}
      {LANES.map((l) => (
        <Arrow key={`a${l.cls}`} from={[l.avgX, l.y + 78]} to={[l.avgX, l.y + 38]} tone="danger" show={trap} delay={0.5} />
      ))}
      {LANES.map((l) => (
        <Label key={`al${l.cls}`} x={l.avgX + 18} y={l.y + 66} anchor="start" size="sm" weight={700} tone="danger" show={trap} delay={0.9}>
          {`average ${l.average}`}
        </Label>
      ))}

      <Label key={`n${s}`} x={420} y={530} anchor="start" weight={650} tone={final ? 'success' : 'accent'} wrap={540} show={s === 0 || final} delay={0.3}>
        {final ? 'Three students are above the middle of their own class' : 'Median = the middle value after sorting. Who is above the middle of their class?'}
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Students who score above their class median',
  steps: [
    { caption: 'Seven students in two classes. The **median** is the middle value when the scores are sorted. Who scores above the median of their own class?' },
    { caption: '`GROUP BY class` makes one group per class, and `ORDER BY score` sorts each group from low to high.' },
    { caption: 'Class A has four scores, so there is no single middle. `PERCENTILE_CONT(0.5)` takes the point halfway: between 60 and 64, which is **62**.', duration: 9000 },
    { caption: 'Class B has three scores. The middle one is **80**.' },
    {
      caption: 'The join puts the class median beside every student, and `WHERE` compares. Ben, Ana and Eli are above it. Gil is **equal** to the median, so Gil is not above.',
      duration: 9500,
      checkpoint: {
        prompt: 'Gil scores 80, and the median of class B is 80. Is Gil in the result?',
        options: ['Yes', 'No'],
        answer: 1,
        explanation: '`>` means strictly more. 80 is not more than 80. With `>=`, Gil would be included.',
      },
    },
    { caption: 'Using `AVG` answers another question. Cara’s very low 10 pulls the average of class A down to 51, so Dev gets in. In class B, Gil gets in too.', duration: 10000 },
    { caption: 'Three students. Say it as: *I calculate one median per class, join it back to the students, and keep the scores above it*.', duration: 8500 },
  ],
  Scene,
});
