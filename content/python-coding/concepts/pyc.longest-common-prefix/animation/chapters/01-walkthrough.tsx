'use client';
import { Box, CodeBlock, Label, Pointer, SceneTitle, cellX, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones: guide letter accent · matching letters success · first difference danger · letters not read yet muted
 */

const CODE = 'def common_prefix(words):\n    first = words[0]\n    for i, ch in enumerate(first):\n        for word in words[1:]:\n            if i == len(word) or word[i] != ch:\n                return first[:i]\n    return first';
const WORDS = ['stream', 'street', 'strap'];
const SHORT = ['stream', 'street', 'st'];
const X = 130;
const CELL = 62;
const Y = (r: number) => 480 + r * 72;
const cx = (i: number) => cellX(X, i, CELL);

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const short = s === 7;
  const words = short ? SHORT : WORDS;
  /** Columns read in this step, and columns that had matched before it. */
  const cols = c.pick<number[]>({ 0: [], 2: [0], 3: [1], 4: [2], 5: [3], 6: [], 7: [2], 8: [] });
  const matched = c.pick({ 0: 0, 3: 1, 4: 2, 5: 3, 7: 2, 8: 3 });
  const stop = s === 5 || short;
  const col = cols[cols.length - 1] ?? 0;

  return (
    <>
      <SceneTitle sub="how much of the beginning do all words share?">Longest common prefix</SceneTitle>
      <CodeBlock x={40} y={125} w={800} lineH={34} code={CODE} focus highlight={c.pick<number[]>({ 0: [], 1: [2, 3], 2: [3, 4, 5], 5: [5, 6], 8: [] })} highlightTone={stop ? 'danger' : 'accent'} />

      {words.map((word, r) => word.split('').map((ch, i) => {
        const now = cols.indexOf(i);
        const wrong = s === 5 && i === 3 && r === 2;
        const base: Tone = i < matched ? 'success' : s === 1 && r === 0 ? 'accent' : 'muted';
        const tone: Tone = wrong ? 'danger' : r === 0 ? 'accent' : 'success';
        const lit = base !== 'muted';
        return (
          <g key={`${short}${r}-${i}`}>
            <Box x={cx(i)} y={Y(r)} w={CELL} h={60} label={ch} mono tone={base} fill={lit ? 'soft' : 'surface'} />
            {now >= 0 && <Box key={`n${s}`} x={cx(i)} y={Y(r)} w={CELL} h={60} label={ch} mono tone={tone} fill="soft" delay={0.5 + now * 2 + r * 0.6} glow={wrong} glowTone="danger" />}
          </g>
        );
      }))}
      <Box x={cx(2)} y={Y(2)} w={CELL} h={60} dashed tone="danger" fill="none" show={short} delay={1.7} />
      <Pointer x={cx(col)} y={Y(2) + 38} label={`i = ${col}`} length={22} tone={stop ? 'danger' : 'accent'} show={cols.length > 0} />

      <Label key={`n${s}`} x={580} y={Y(1)} anchor="start" size="sm" weight={650} tone={stop ? 'danger' : s === 6 || s >= 8 ? 'success' : 'muted'} wrap={370} show={s >= 1} delay={cols.length > 0 ? 2.1 : 0.4}>
        {c.pick({ 1: 'the first word is the guide', 2: 's, s, s: all the same', 3: 't, t, t: all the same', 4: 'r, r, r: all the same', 5: 'e, e, a: not the same, stop', 6: 'first[:3] = "str"', 7: '"st" has no letter at index 2: stop, return "st"', 8: 'stop at the first difference or the end of a word' })}
      </Label>
      <Label x={580} y={Y(0)} anchor="start" size="sm" mono tone="muted" show={cols.length > 0}>{`ch = '${'stream'[col]}'`}</Label>
    </>
  );
}

export default defineChapter({
  title: 'Find the longest common prefix of a list of words',
  steps: [
    { caption: 'A **prefix** is the beginning of a word. Which is the longest beginning that all three words share?', duration: 6500 },
    { caption: 'Write the words under each other. The first word is the guide: go through its letters one by one, with their position `i`.', duration: 7500 },
    { caption: 'Position 0: the guide has "s". Look **down the column**. Both other words have "s" too, so go on.', duration: 7000 },
    { caption: 'Position 1: "t" in every word. Go on.', duration: 5000 },
    { caption: 'Position 2: "r" in every word. Go on.', duration: 5000 },
    {
      caption: 'Position 3: "stream" and "street" have "e", but "strap" has **"a"**. The words part here, so the function returns at once.',
      duration: 8000,
      checkpoint: {
        prompt: 'Position 3 holds e, e and a. What does the function return?',
        options: ['"stre"', '"str"', '"st"'],
        answer: 1,
        explanation: 'Positions 0, 1 and 2 matched. first[:3] is the first three letters, "str".',
      },
    },
    { caption: 'Everything before position 3 matched. `first[:3]` cuts out exactly that part: **"str"**.', duration: 6500 },
    { caption: 'A trap is a **shorter word**. "st" has no letter at position 2, and reading it would raise an error. So the code checks `i == len(word)` first.', duration: 9000 },
    { caption: 'In the interview: compare column by column and stop at the first difference. At most every letter is read **once**. Also ask what to return for an empty list.', duration: 9000 },
  ],
  Scene,
});
