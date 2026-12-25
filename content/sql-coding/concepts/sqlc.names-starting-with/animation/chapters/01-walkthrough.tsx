'use client';
import { Box, Cells, CodeBlock, Label, SceneTitle, Table, cellX, defineChapter, useLessonClock, type Tone } from '@/lesson';

// Roles: success = letter or name matches, danger = does not match, accent = wildcard, info = the name being tested.
const QUERY = `SELECT name
FROM people
WHERE name LIKE 'A%'
   OR name LIKE '_a%';`;
const ANY_CASE = `SELECT name
FROM people
WHERE LOWER(name) LIKE 'a%'
   OR LOWER(name) LIKE '_a%';`;

const NAMES = ['Anita', 'Ravi', 'Bhanu', 'amit', 'Sara'] as const;
const FIRST = [true, false, false, false, false];
const SECOND = [false, true, false, false, true];
/** Row tested in steps 2 to 6. */
const FROM_STEP = 2;

const TY = 330;
const RH = 58;
const rowY = (i: number) => TY + RH * (i + 1) + RH / 2;
const CX = 420;
const P1_Y = 380;
const NAME_Y = 500;
const P2_Y = 620;

function Pattern({ y, fixed, len, ok, delay }: { y: number; delay: number; fixed: readonly (readonly [string, Tone])[]; len: number; ok?: boolean }) {
  const n = fixed.length;
  const left = cellX(CX, n) - 36;
  const right = cellX(CX, len - 1) + 36;
  return (
    <>
      {fixed.map(([ch, tone], i) => (
        <Box key={i} x={cellX(CX, i)} y={y} w={72} h={60} label={ch} mono tone={tone === 'accent' ? 'accent' : 'ink'} fill="soft" from="none" />
      ))}
      {ok !== undefined && <Box x={cellX(CX, n - 1)} y={y} w={72} h={60} label={fixed[n - 1]![0]} mono tone={fixed[n - 1]![1]} fill="soft" delay={delay} />}
      <Box x={(left + right) / 2} y={y} w={right - left} h={60} label="%" mono tone="accent" fill="soft" from="none" />
    </>
  );
}

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const testing = c.during(FROM_STEP, 6);
  const i = testing ? s - FROM_STEP : 0;
  const name = NAMES[i]!;
  const len = testing ? name.length : 5;
  const firstOk = testing ? FIRST[i]! : undefined;
  const secondOk = testing ? SECOND[i]! : undefined;

  const tint: Record<number, Tone> = {};
  if (testing) tint[i] = 'info';
  if (s === 7) NAMES.forEach((_, k) => (tint[k] = FIRST[k] || SECOND[k] ? 'success' : 'danger'));
  if (s === 8) [0, 1, 3, 4].forEach((k) => (tint[k] = 'success'));

  return (
    <>
      <SceneTitle>Match letters by position with LIKE</SceneTitle>
      <CodeBlock x={40} y={90} w={540} lineH={38} lang="sql" code={QUERY} focus highlight={testing || s === 1 ? [3, 4] : s === 7 ? [1] : []} show={s < 8} />
      <CodeBlock x={40} y={90} w={540} lineH={38} lang="sql" code={ANY_CASE} focus highlight={[3, 4]} show={s === 8} />

      <Table label="people" columns={['name', 'result']} rows={NAMES.map((n) => [n, ''])} x={40} y={TY} rowH={RH} colW={[110, 130]} highlightRows={tint} />
      {NAMES.map((n, k) => {
        const kept = FIRST[k] || SECOND[k] || s === 8 && n === 'amit';
        return (
          <Label key={n} x={164} y={rowY(k)} anchor="start" size="sm" weight={700} tone={kept ? 'success' : 'danger'} show={s >= FROM_STEP + k} delay={s === FROM_STEP + k ? 2.2 : 0}>
            {kept ? 'keep' : 'drop'}
          </Label>
        );
      })}

      <Label x={400} y={rowY(1)} anchor="start" weight={650} tone="accent" wrap={540} show={s === 0}>
        Goal: names that start with capital A, or that have a small a as the second letter
      </Label>

      <Label x={CX} y={P1_Y - 48} anchor="start" size="sm" tone="muted" show={s >= 1 && s <= 6}>
        starts with A
      </Label>
      <Label x={CX} y={P2_Y - 48} anchor="start" size="sm" tone="muted" show={s >= 1 && s <= 6}>
        second letter is a
      </Label>
      {s >= 1 && s <= 6 && (
        <>
          <Pattern key={`p1${s}`} y={P1_Y} delay={0.6} len={len} ok={firstOk} fixed={[['A', firstOk ? 'success' : 'danger']]} />
          <Pattern key={`p2${s}`} y={P2_Y} delay={1.3} len={len} ok={secondOk} fixed={[['_', 'accent'], ['a', secondOk ? 'success' : 'danger']]} />
        </>
      )}
      <Label x={CX} y={NAME_Y} anchor="start" size="sm" weight={650} tone="accent" wrap={520} show={s === 1}>
        % means any letters, or none. _ means exactly one letter.
      </Label>
      {testing && <Cells key={name} values={name.split('')} x={CX} y={NAME_Y} indices={false} />}
      {testing && (firstOk || secondOk) && <Box key={`hit${s}`} x={cellX(CX, firstOk ? 0 : 1)} y={NAME_Y} w={72} h={72} radius={8} tone="success" fill="soft" delay={firstOk ? 0.6 : 1.3} />}
      <Label key={`f${s}`} x={835} y={P1_Y} anchor="start" size="sm" weight={700} tone={firstOk ? 'success' : 'danger'} show={testing} delay={0.8}>
        {firstOk ? 'match' : 'no match'}
      </Label>
      <Label key={`s${s}`} x={835} y={P2_Y} anchor="start" size="sm" weight={700} tone={secondOk ? 'success' : 'danger'} show={testing} delay={1.5}>
        {secondOk ? 'match' : 'no match'}
      </Label>

      <Label x={400} y={rowY(1)} anchor="start" weight={650} tone="success" wrap={540} show={s === 7}>
        Result: Anita, Ravi and Sara
      </Label>
      <Label x={400} y={rowY(3)} anchor="start" weight={650} tone="success" wrap={540} show={s === 8} delay={0.4}>
        LOWER turns every letter small before comparing, so amit is found too
      </Label>
    </>
  );
}

export default defineChapter({
  title: "Find names that start with 'A' or have 'a' as the second letter",
  steps: [
    { caption: 'Five names. We want those that **start with A**, and those whose **second letter is a**.' },
    { caption: '`LIKE` compares text with a pattern. `%` stands for any letters, even none. `_` stands for **exactly one** letter, so `_a%` skips one letter and then needs an a.', duration: 9000 },
    { caption: 'Anita: the first letter is A, so the first pattern matches. The second letter is n, but `OR` needs only **one** match. Keep it.' },
    { caption: 'Ravi does not start with A. In the second pattern `_` accepts the R, and the next letter is a. Keep it.' },
    {
      caption: 'Bhanu has an a, but in third place. `_` covers one letter only, so the pattern looks at the h and fails. Drop it.',
      duration: 8500,
      checkpoint: {
        prompt: "Does `LIKE '_a%'` match Bhanu?",
        options: ['Yes, it contains an a', 'No, the a is in third place'],
        answer: 1,
        explanation: "One underscore skips exactly one letter. To find an a anywhere, use '%a%'.",
      },
    },
    { caption: 'amit starts with a **small** a. In PostgreSQL, `LIKE` treats small and capital letters as different, so amit is dropped.' },
    { caption: 'Sara: `_` accepts the S, and the second letter is a. Keep it.' },
    { caption: 'The result has three names: Anita, Ravi and Sara.' },
    { caption: 'If small and capital letters should count the same, compare `LOWER(name)` with small patterns. Say it as: *percent is any letters, underscore is exactly one*.', duration: 9000 },
  ],
  Scene,
});
