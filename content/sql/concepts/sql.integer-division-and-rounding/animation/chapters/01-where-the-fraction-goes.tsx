'use client';
import { Arrow, Box, CodeBlock, Label, SceneTitle, defineChapter, useLessonClock, type Tone } from '@/lesson';

const LY = 470; // number line y
const vx = (v: number) => 500 + v * 100;
const TICKS = [-4, -3, -2, -1, 0, 1, 2, 3, 4];

type Move = { from: number; to: number; tone: Tone; tag: string; below?: boolean };
const MOVES: Record<number, Move[]> = {
  0: [
    { from: 3.5, to: 3, tone: 'warning', tag: '7 / 2' },
    { from: -3.5, to: -3, tone: 'warning', tag: '-7 / 2' },
  ],
  1: [{ from: 0.75, to: 0, tone: 'danger', tag: '3 / 4' }],
  4: [
    { from: 2.5, to: 3, tone: 'accent', tag: 'ROUND(2.5)' },
    { from: -2.5, to: -3, tone: 'accent', tag: 'ROUND(-2.5)' },
  ],
  5: [
    { from: 2.1, to: 3, tone: 'accent', tag: 'CEIL' },
    { from: 2.1, to: 2, tone: 'info', tag: 'FLOOR', below: true },
    { from: -2.1, to: -2, tone: 'accent', tag: 'CEIL' },
    { from: -2.1, to: -3, tone: 'info', tag: 'FLOOR', below: true },
  ],
};

const CODE: Record<number, string> = {
  0: 'SELECT 7 / 2;    -- 3\nSELECT -7 / 2;   -- -3',
  1: 'SELECT 3 / 4;',
  2: 'SELECT 3 * 100.0 / 4;         -- 75.0000000000000000\nSELECT CAST(3 AS NUMERIC) / 4; -- 0.75000000000000000000',
  3: 'SELECT ROUND(10.00 / 3, 2);  -- 3.33\nSELECT ROUND(2.345, 2);      -- 2.35',
  4: 'SELECT ROUND(2.5);   -- 3\nSELECT ROUND(-2.5);  -- -3',
  5: 'SELECT CEIL(2.1), FLOOR(2.1);    -- 3, 2\nSELECT CEIL(-2.1), FLOOR(-2.1);  -- -2, -3',
};

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const moves = MOVES[s];
  const line = !!moves;
  const fromSet = moves ? Array.from(new Set(moves.map((m) => m.from))) : [];

  return (
    <>
      <SceneTitle sub="integer ÷ integer drops the fraction; ROUND, CEIL and FLOOR choose how">Integer division and rounding</SceneTitle>

      <CodeBlock key={s} x={40} y={140} w={920} lineH={40} lang="sql" code={CODE[s] ?? ''} />

      {/* number line */}
      <Arrow from={[70, LY]} to={[930, LY]} head="none" tone="muted" show={line} draw={false} />
      {TICKS.map((t) => (
        <g key={t}>
          <Box x={vx(t)} y={LY} w={3} h={18} radius={1} tone="muted" fill="solid" show={line} />
          <Label x={vx(t)} y={LY + 40} size="sm" mono tone={t === 0 ? 'ink' : 'faint'} show={line}>
            {String(t)}
          </Label>
        </g>
      ))}
      {fromSet.map((v) => (
        <g key={`${s}-f${v}`}>
          <Box x={vx(v)} y={LY} w={18} h={18} radius={9} tone="faint" fill="soft" show={line} />
          <Label x={vx(v)} y={LY + (moves!.some((m) => m.below) ? 130 : 85)} size="xs" mono tone="muted" show={line}>
            {String(v)}
          </Label>
        </g>
      ))}
      {(moves ?? []).map((m, i) => {
        const dy = m.below ? 50 : -50;
        return (
          <g key={`${s}-${i}`}>
            <Arrow from={[vx(m.from), LY + (m.below ? 14 : -14)]} to={[vx(m.to), LY + (m.below ? 14 : -14)]} bend={(m.to > m.from ? -0.8 : 0.8) * (m.below ? -1 : 1)} tone={m.tone} show={line} delay={0.3 + i * 0.25} />
            <Box x={vx(m.to)} y={LY} w={22} h={22} radius={11} tone={m.tone} fill="solid" show={line} delay={0.5 + i * 0.25} />
            <Label x={(vx(m.from) + vx(m.to)) / 2} y={LY + dy * 1.7} size="xs" mono weight={650} tone={m.tone} show={line} delay={0.3 + i * 0.25}>
              {m.tag}
            </Label>
          </g>
        );
      })}

      {/* step-specific notes */}
      <Label x={500} y={650} size="sm" tone="muted" wrap={900} show={s === 0}>
        the fraction is dropped toward zero, never rounded
      </Label>
      <Label x={500} y={650} size="sm" tone="danger" weight={620} wrap={900} show={s === 1}>
        3 of 4 orders were large, and the share shows 0: no error, no warning
      </Label>

      {/* step 2: decimal keeps the fraction */}
      <Box x={260} y={430} w={380} h={130} label="3 / 4" sub="integer ÷ integer → 0" mono tone="danger" fill="soft" show={s === 2} />
      <Box x={740} y={430} w={380} h={130} label="3 * 100.0 / 4" sub="decimal involved → 75.0000…" mono tone="success" fill="soft" show={s === 2} delay={0.3} />
      <Label x={500} y={600} size="sm" tone="muted" wrap={880} show={s === 2}>
        one NUMERIC side is enough; NUMERIC keeps exact digits, so it is the type for money
      </Label>

      {/* step 3: ROUND to n places */}
      <Label x={120} y={400} anchor="start" size="md" mono show={s === 3}>
        3.3333333333333333
      </Label>
      <Arrow from={[470, 390]} to={[600, 390]} tone="accent" label="ROUND(…, 2)" labelSize="xs" show={s === 3} delay={0.3} />
      <Label x={630} y={400} anchor="start" size="lg" mono weight={650} tone="success" show={s === 3} delay={0.5}>
        3.33
      </Label>
      <Label x={120} y={500} anchor="start" size="md" mono show={s === 3}>
        2.345
      </Label>
      <Arrow from={[470, 490]} to={[600, 490]} tone="accent" label="ROUND(…, 2)" labelSize="xs" show={s === 3} delay={0.6} />
      <Label x={630} y={500} anchor="start" size="lg" mono weight={650} tone="success" show={s === 3} delay={0.8}>
        2.35
      </Label>
      <Label x={500} y={620} size="sm" tone="muted" wrap={880} show={s === 3}>
        n = digits kept after the decimal point; round at the end, for display
      </Label>

      <Label x={500} y={680} size="sm" tone="accent" weight={620} wrap={900} show={s === 4}>
        a tie (exactly halfway) goes away from zero
      </Label>
      <Label x={500} y={690} size="sm" tone="muted" wrap={900} show={s === 5}>
        CEIL always moves up, FLOOR always down, even below zero
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Where the fraction goes',
  steps: [
    { caption: 'Divide two **integers** (whole numbers) and SQL returns an integer. `7 / 2` is **3**: the .5 is thrown away, toward zero, so `-7 / 2` is -3. Nothing is rounded.', duration: 9000 },
    {
      caption: '`3 / 4` is **0**. If 3 of 4 orders were large and you divide two counts, the share silently becomes 0 instead of 75%.',
      duration: 8000,
      checkpoint: {
        prompt: 'What does SELECT 3 / 4; return?',
        options: ['0.75', '0', '1'],
        answer: 1,
        explanation: 'Both sides are integers, so the result is an integer and the fraction .75 is dropped toward zero.',
      },
    },
    { caption: 'The fix: make **one side a decimal**. `100.0` or `CAST(3 AS NUMERIC)` is enough. `NUMERIC` (an exact decimal type) keeps every digit exactly, which is why money uses it.', duration: 9000 },
    { caption: '**`ROUND(value, n)`** keeps `n` digits after the decimal point: 3.3333… becomes 3.33 and 2.345 becomes 2.35. Round at the end, when you display.', duration: 8000 },
    { caption: 'A value exactly halfway is a **tie**. For `NUMERIC`, PostgreSQL rounds ties **away from zero**: `ROUND(2.5)` is 3 and `ROUND(-2.5)` is -3.', duration: 8500 },
    { caption: '**`CEIL`** always rounds **up** to the larger whole number and **`FLOOR`** always **down**. So `CEIL(-2.1)` is -2 and `FLOOR(-2.1)` is -3. Interview line: integer ÷ integer drops the fraction; cast to NUMERIC, then round.', duration: 10500 },
  ],
  Scene,
});
