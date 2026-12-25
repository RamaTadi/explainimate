'use client';
import { CodeBlock, Label, SceneTitle, Table, Travel, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones: first test (name) info · second test (marks) warning · combined mask accent · kept rows success · dropped rows / errors danger
 */

const MASK = 'mask = (df["name"] == "John") | (df["marks"] > 90)\ndf[mask]';
const QUERY = "df.query('name == \"John\" or marks > 90')";
const BAD = 'df["name"] == "John" or df["marks"] > 90\ndf["name"] == "John" | df["marks"] > 90';
const ROWS: [string, number][] = [['John', 72], ['Priya', 95], ['John', 93], ['Omar', 88], ['Mei', 90]];
const isJohn = ROWS.map((r) => r[0] === 'John');
const above = ROWS.map((r) => r[1] > 90);
const keep = ROWS.map((_, i) => isJohn[i]! || above[i]!);
const KEPT = ROWS.map((_, i) => i).filter((i) => keep[i]);
const TY = 325;
const H = 56;
const ry = (i: number) => TY + H * (i + 1.5);
const COL = [310, 445, 580];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const bad = s === 6;
  const code = bad ? BAD : s === 5 ? QUERY : s === 7 ? `${MASK}\n${QUERY}` : MASK;
  const heads: [string, Tone, number][] = [['John?', 'info', 1], ['> 90?', 'warning', 2], ['mask', 'accent', 3]];
  const cols = [isJohn, above, keep];
  const rowTint: Record<number, Tone> = {};
  if (s >= 4 && !bad) ROWS.forEach((_, i) => { if (keep[i]) rowTint[i] = 'success'; });
  const showCols = s <= 4 ? s : 0;

  return (
    <>
      <SceneTitle sub="keep a row if at least one test is true">Filter rows with OR</SceneTitle>
      <CodeBlock key={s === 5 ? 'q' : bad ? 'b' : s === 7 ? 'both' : 'm'} x={40} y={125} w={820} lineH={38} code={code} focus highlight={c.pick<number[]>({ 0: [], 1: [1], 4: [2], 5: [], 6: [1, 2], 7: [] })} highlightTone={bad ? 'danger' : 'accent'} />

      <Table label="df" columns={['name', 'marks']} colW={[120, 100]} rowH={H} x={40} y={TY} rows={ROWS} highlightRows={rowTint} dimRows={s >= 4 && !bad ? [3, 4] : []} highlightCols={s === 1 ? { 0: 'info' } : s === 2 ? { 1: 'warning' } : {}} />

      {heads.map(([h, t, at], k) => (
        <g key={h}>
          <Label x={COL[k]!} y={TY + H / 2} size="sm" mono weight={700} tone={t} show={showCols >= at}>{h}</Label>
          {ROWS.map((_, i) => {
            const v = cols[k]![i]!;
            return <Label key={i} x={COL[k]!} y={ry(i)} size="sm" mono weight={v ? 700 : 500} tone={v ? t : 'faint'} show={showCols >= at} delay={s === at ? (s === 3 ? 1.5 + i * 0.12 : 0.5 + i * 0.2) : 0}>{v ? 'True' : 'False'}</Label>;
          })}
        </g>
      ))}
      {s === 3 && ROWS.flatMap((_, i) => [0, 1].map((k) => (
        <Travel key={`${i}${k}`} path={[[COL[k]!, ry(i)], [COL[2]!, ry(i)]]} label={cols[k]![i] ? 'True' : 'False'} tone={cols[k]![i] ? heads[k]![1] : 'faint'} delay={0.4 + i * 0.12} duration={1} absorb />
      )))}

      <Table label="result" columns={['name', 'marks']} colW={[140, 110]} rowH={H} x={s >= 5 ? 420 : 690} y={TY} rows={KEPT.map((i) => ROWS[i]!)} highlightRows={{ 0: 'success', 1: 'success', 2: 'success' }} show={s >= 4 && !bad} delay={s === 4 ? 1.4 : 0} />
      {s === 4 && KEPT.map((i, r) => (
        <Travel key={i} path={[[COL[2]!, ry(i)], [810, ry(r)]]} label={ROWS[i]![0]} tone="success" delay={0.4 + r * 0.15} duration={1} absorb />
      ))}

      <Label x={330} y={368} anchor="start" size="sm" mono tone="danger" weight={650} show={bad} delay={0.6}>1 or</Label>
      <Label x={330} y={440} anchor="start" size="sm" tone="ink" wrap={600} show={bad} delay={0.6}>ValueError: the truth value of a Series is ambiguous. “or” needs one answer, not a column.</Label>
      <Label x={330} y={530} anchor="start" size="sm" mono tone="danger" weight={650} show={bad} delay={1.4}>2 no brackets</Label>
      <Label x={330} y={580} anchor="start" size="sm" tone="ink" wrap={600} show={bad} delay={1.4}>{'TypeError: | runs first and tries to combine "John" with the marks.'}</Label>

      <Label key={`n${s}`} x={40} y={705} anchor="start" size="sm" weight={650} tone={c.pick<Tone>({ 0: 'muted', 1: 'info', 2: 'warning', 3: 'accent', 4: 'success' })} show={!bad} delay={s >= 1 && s <= 4 ? 1.6 : 0}>
        {c.pick({
          0: 'condition: name is John, or marks above 90',
          1: 'one answer per row',
          2: '90 is not above 90, so Mei gets False',
          3: 'True if at least one side is True',
          4: 'rows 0, 1 and 2 stay',
          5: 'same rows, the condition is written as text',
          7: 'mask or query: same result',
        })}
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Filter rows with OR: boolean mask and query()',
  steps: [
    { caption: 'Five students. We want the rows where the name is John **or** the marks are above 90.' },
    { caption: 'The first test compares the whole `name` column. The result is not one answer but a **column** of `True` and `False`.', duration: 7500 },
    { caption: 'The second test does the same for `marks`. Mei has exactly 90, which is not above 90, so that row is `False`.', duration: 7500 },
    {
      caption: '`|` means "or" and combines the two columns **row by row**. This final column is called a **boolean mask**.',
      duration: 8000,
      checkpoint: {
        prompt: 'Priya: name test False, marks test True. What does | give for that row?',
        options: ['True', 'False', 'An error'],
        answer: 0,
        explanation: 'With "or", one True is enough.',
      },
    },
    { caption: '`df[mask]` keeps the rows where the mask is `True`. John with 93 passes both tests but still appears **once**.', duration: 7500 },
    { caption: '`query` does the same with the condition written as **text**. Column names need no quotes, and the word `or` is allowed here.', duration: 8000 },
    { caption: 'Two classic mistakes with masks: writing `or` instead of `|`, and leaving out the **brackets** around each comparison. Both stop with an error.', duration: 10000 },
    { caption: 'In the interview: one mask per condition, each in brackets, joined with `|`. Then offer `query()` as the more readable version.' },
  ],
  Scene,
});
