'use client';
import { CodeBlock, Label, SceneTitle, Table, Travel, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones: the number being cleaned accent · its digits info · valid result success · None and the wrong guess danger
 */

const CODE = 'def clean_phone(raw):\n    digits = re.sub(r"\\D", "", raw)\n    if len(digits) == 11 and digits[0] == "1":\n        digits = digits[1:]\n    if len(digits) != 10:\n        return None\n    return f"{digits[:3]}-{digits[3:6]}-{digits[6:]}"';
/** raw text, digits after cleaning, result */
const ROWS: [string, string, string][] = [
  ['(415) 555-0132', '4155550132', '415-555-0132'],
  ['+1 415.555.0198', '4155550198', '415-555-0198'],
  ['1-212-555-0147', '2125550147', '212-555-0147'],
  ['415 555 01', '41555501', 'None'],
  ['415-555-0132 x12', '415555013212', 'None'],
];
const TY = 410;
const H = 48;
const W = [270, 220, 85, 230];
const TX = 60;
const ry = (i: number) => TY + H * (i + 1.5);
const DX = TX + 270 + 14;
const LX = TX + 490 + 14;
const RX = TX + 575 + 14;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const row = c.pick({ 0: -1, 1: 0, 3: 1, 5: 2, 6: 3, 7: 4, 8: 4, 9: -1 });
  const trap = s === 8;
  /** Rows whose digits / result are visible. */
  const digitsUpTo = c.pick({ 0: -1, 1: 0, 3: 1, 5: 2, 6: 3, 7: 4 });
  const resultUpTo = c.pick({ 0: -1, 2: 0, 4: 1, 5: 2, 6: 3, 7: 4 });
  const tint: Record<number, Tone> = row >= 0 ? { [row]: trap ? 'danger' : 'accent' } : {};
  const newDigits = s === 1 || s === 3 || c.during(5, 7);
  const newResult = s === 2 || s === 4 || c.during(5, 7);
  const both = newDigits && newResult;

  return (
    <>
      <SceneTitle sub="many formats in, one format out">Clean up phone numbers</SceneTitle>
      <CodeBlock x={40} y={125} w={830} lineH={32} code={CODE} focus highlight={c.pick<number[]>({ 0: [], 1: [2], 2: [5, 7], 3: [2, 3], 4: [4, 7], 5: [2, 3, 4, 7], 6: [2, 5, 6], 8: [], 9: [] })} />

      <Table columns={['raw', 'digits', 'length', 'result']} colW={W} rowH={H} x={TX} y={TY} rows={ROWS.map((r) => [r[0], '', '', ''])} highlightRows={tint} />
      {ROWS.map((r, i) => {
        const withCode = s === 3 && i === 1;
        const text = withCode ? `1${r[1]}` : r[1];
        const now = i === row;
        const d = now && newDigits ? 1.5 : 0;
        const rd = now && newResult ? (both ? 2.7 : 1.5) : 0;
        const bad = r[2] === 'None';
        return (
          <g key={i}>
            <Label key={`d${text}`} x={DX} y={ry(i)} anchor="start" size="sm" mono tone="info" show={i <= digitsUpTo} delay={s === 4 && i === 1 ? 0.4 : d}>{text}</Label>
            <Label key={`l${text}`} x={LX} y={ry(i)} anchor="start" size="sm" mono tone={bad ? 'danger' : 'muted'} show={i <= digitsUpTo} delay={s === 4 && i === 1 ? 0.4 : d}>{String(text.length)}</Label>
            <Label x={RX} y={ry(i)} anchor="start" size="sm" mono weight={700} tone={bad ? 'danger' : 'success'} show={i <= resultUpTo && !(trap && i === 4)} delay={rd}>{r[2]}</Label>
          </g>
        );
      })}
      {newDigits && row >= 0 && (
        <Travel key={`a${s}`} path={[[TX + 130, ry(row)], [DX + 90, ry(row)]]} label={s === 3 ? `1${ROWS[row]![1]}` : ROWS[row]![1]} tone="info" delay={0.5} duration={1} absorb />
      )}
      {newResult && row >= 0 && (
        <Travel key={`b${s}`} path={[[DX + 90, ry(row)], [RX + 86, ry(row)]]} label={ROWS[row]![2]} tone={ROWS[row]![2] === 'None' ? 'danger' : 'success'} delay={both ? 1.8 : 0.6} duration={0.9} absorb />
      )}
      <Label x={RX} y={ry(4)} anchor="start" size="sm" mono weight={700} tone="danger" show={trap} delay={0.8}>555-501-3212</Label>
      <Label x={TX} y={722} anchor="start" size="sm" weight={650} tone="danger" show={trap} delay={1.2}>digits[-10:] invents a number that looks valid</Label>
      <Label x={TX} y={722} anchor="start" size="sm" weight={650} tone="success" show={s === 9}>strip, check the length, then format</Label>
    </>
  );
}

export default defineChapter({
  title: 'Clean up messy phone numbers',
  steps: [
    { caption: 'Five phone numbers in five formats. We want `415-555-0132` for each valid one, and `None` for the rest. Valid means **ten digits**, with an optional country code 1.' },
    { caption: 'Don’t write a rule per format. `\\D` matches every character that is **not a digit**, and `re.sub` removes them all.', duration: 7500 },
    { caption: 'Ten digits, so it is valid. Slices cut out groups of 3, 3 and 4, and the f-string puts dashes between them.', duration: 7000 },
    { caption: 'The second number leaves **11 digits**. The extra one is the country code 1 at the front.', duration: 6500 },
    { caption: 'Line 4 drops the first digit. Now there are ten, and the number can be formatted.', duration: 6000 },
    { caption: 'The third number has the same country code, only written differently. No new rule is needed.', duration: 6500 },
    { caption: 'Here only 8 digits are left. We can’t guess the missing ones, so return `None`.', duration: 6500 },
    {
      caption: 'The last one has an extension, x12. That makes 12 digits, so this is `None` as well.',
      duration: 7500,
      checkpoint: {
        prompt: '415-555-0132 x12 contains 12 digits. What does clean_phone return?',
        options: ['415-555-0132', '555-501-3212', 'None'],
        answer: 2,
        explanation: 'Only 11 digits with a leading 1 are shortened. 12 is not 10, so the function returns None.',
      },
    },
    { caption: 'A trap: keeping just the **last ten digits** would accept this row and return a wrong number. `None` is honest, and you can follow it up.', duration: 8500 },
    { caption: 'In the interview: strip to digits, drop the country code, **check the length**, format. Ask which countries and extensions to expect.' },
  ],
  Scene,
});
