'use client';
import { Box, CodeBlock, Label, SceneTitle, Travel, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones: the pattern piece being explained and text in flight accent · text that fits success · text that breaks the pattern danger
 */

const CODE = 'import re\n\nEMAIL = r"[\\w.+-]+@[\\w-]+(\\.[\\w-]+)+"\n\ndef is_valid(text):\n    return re.fullmatch(EMAIL, text) is not None';
const PIECES = [
  { x: 150, w: 200, p: '[\\w.+-]+', tag: 'name', means: 'one or more letters, digits, or _ . + -' },
  { x: 312, w: 84, p: '@', tag: 'at sign', means: 'exactly one @' },
  { x: 462, w: 176, p: '[\\w-]+', tag: 'domain', means: 'one or more letters, digits, _ or -' },
  { x: 670, w: 200, p: '(\\.[\\w-]+)+', tag: 'ending', means: 'a dot and a word, one or more times' },
];
const EXTRA_X = 865;
const PY = 432;
const SY = 505;
const TESTS: { text: string; ok: boolean; msg: string; seg: [string, number, boolean][] }[] = [
  { text: 'mia.roy@mail.co.in', ok: true, msg: 'every piece fits, nothing is left over', seg: [['mia.roy', 0, true], ['@', 1, true], ['mail', 2, true], ['.co.in', 3, true]] },
  { text: 'omar@shop', ok: false, msg: 'no dot after the domain, so no ending', seg: [['omar', 0, true], ['@', 1, true], ['shop', 2, true], ['', 3, false]] },
  { text: 'zoe@@mail.com', ok: false, msg: 'a domain cannot start with @', seg: [['zoe', 0, true], ['@', 1, true], ['@', 2, false]] },
  { text: 'li@mail.com now', ok: false, msg: 'left over: " now"', seg: [['li', 0, true], ['@', 1, true], ['mail', 2, true], ['.com', 3, true], ['now', 4, false]] },
];
const tx = (k: number) => (k % 2 ? 530 : 50);
const ty = (k: number) => (k < 2 ? 650 : 702);
const px = (j: number) => (j < 4 ? PIECES[j]!.x : EXTRA_X);
const pw = (j: number) => (j < 4 ? PIECES[j]!.w : 110);

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const teach = c.during(1, 3);
  const k = s - 4;
  const test = k >= 0 && k < 4 ? TESTS[k] : undefined;
  const taught = s === 1 ? [0] : s === 2 ? [1, 2] : s === 3 ? [3] : [];
  const shown = c.pick({ 0: 0, 1: 1, 2: 3, 3: 4 });
  const go = (j: number) => 0.4 + j * 0.45;

  return (
    <>
      <SceneTitle sub="does the whole text have the shape name@domain.ending?">Check an email address</SceneTitle>
      <CodeBlock x={40} y={125} w={760} lineH={35} code={CODE} focus highlight={c.pick<number[]>({ 0: [], 1: [3], 4: [6], 8: [] })} />

      {PIECES.map((p, j) => {
        const on = taught.includes(j);
        return <Box key={p.tag} x={p.x} y={PY} w={p.w} h={52} mono labelSize="sm" label={p.p} tag={p.tag} tone={on ? 'accent' : 'muted'} fill={on ? 'soft' : 'surface'} show={j < shown} />;
      })}
      {taught.map((j, n) => (
        <Label key={`m${j}`} x={50} y={SY + 12 + n * 42} anchor="start" size="sm" tone="accent" delay={0.4 + n * 0.5}>{`${PIECES[j]!.tag}: ${PIECES[j]!.means}`}</Label>
      ))}

      {TESTS.map((t, i) => (
        <g key={t.text}>
          <Label x={tx(i)} y={ty(i)} anchor="start" size="sm" mono tone={test && i !== k ? 'faint' : 'ink'} weight={i === k ? 700 : 500}>{t.text}</Label>
          <Label x={tx(i) + 290} y={ty(i)} anchor="start" size="sm" mono weight={700} tone={t.ok ? 'success' : 'danger'} show={s >= 4 + i} delay={i === k ? 3 : 0}>{t.ok ? 'True' : 'False'}</Label>
        </g>
      ))}

      {test?.seg.map(([t, j, fits], n) => (
        <Box key={`b${s}-${j}`} x={px(j)} y={SY} w={pw(j)} h={48} mono labelSize="sm" label={t} dashed={!t} tone={fits ? 'success' : 'danger'} fill="soft" delay={go(n) + 0.8} />
      ))}
      {test?.seg.map(([t, j, fits], n) =>
        t ? <Travel key={`t${s}-${j}`} path={[[tx(k) + 40 + n * 50, ty(k)], [px(j), SY]]} label={t} tone={(fits ? 'accent' : 'danger') as Tone} delay={go(n)} duration={0.8} absorb /> : null,
      )}
      <Label key={`r${s}`} x={50} y={575} anchor="start" size="sm" weight={600} tone={test?.ok ? 'success' : 'danger'} show={!!test} delay={2.8}>{test?.msg ?? ''}</Label>

      <Label x={50} y={515} anchor="start" size="sm" tone="success" show={s >= 8}>the pattern checks the shape</Label>
      <Label x={50} y={560} anchor="start" size="sm" tone="muted" show={s >= 8} delay={0.4}>only a confirmation email shows that the mailbox exists</Label>
    </>
  );
}

export default defineChapter({
  title: 'Check whether an email address is valid with a regular expression',
  steps: [
    { caption: 'Which of these four texts are email addresses? We check the **shape**: a name, an `@`, a domain, and an ending such as `.com`.' },
    { caption: 'A **regular expression** is a pattern for text. Square brackets list the allowed characters, `\\w` means a letter, digit or underscore, and `+` means one or more. This piece catches the name.', duration: 11000 },
    { caption: 'Next comes one plain `@`, then the domain. A dot is **not** allowed in this piece.', duration: 7000 },
    { caption: 'A dot alone means "any character", so a **real dot** is written `\\.`. The round brackets group "dot plus word", and the last `+` lets the group repeat.', duration: 10000 },
    { caption: 'Test `mia.roy@mail.co.in`. Every piece finds its text, and the ending repeats: `.co`, then `.in`. **Valid**.', duration: 8500 },
    { caption: '`omar@shop` has a name, an `@` and a domain, but no dot. The ending finds nothing: **not valid**.', duration: 7500 },
    { caption: 'In `zoe@@mail.com`, the domain has to start right after the first `@`, but there is another `@`. **Not valid**.', duration: 7500 },
    {
      caption: 'The start of `li@mail.com now` fits, but " now" is left over. `re.fullmatch` needs the **whole** text, so it says no. `re.match` ignores the rest and would accept it.',
      duration: 11000,
      checkpoint: {
        prompt: 'The text is "li@mail.com now". What does re.fullmatch do?',
        options: ['Accepts it: the start fits', 'Rejects it: text is left over', 'Raises an error'],
        answer: 1,
        explanation: 'fullmatch succeeds only if the pattern covers the text from the first to the last character.',
      },
    },
    { caption: 'In the interview: name, `@`, domain, ending, and **`fullmatch`** so nothing is left over. Then add that a pattern checks only the shape, not whether the mailbox exists.' },
  ],
  Scene,
});
