'use client';
import { Box, Cells, CodeBlock, Label, SceneTitle, Travel, cellX, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones: words ink · words on the move accent · the result success · the letter-by-letter mistake danger
 */

const CODE = 'def reverse_words(sentence):\n    words = sentence.split()\n    flipped = words[::-1]\n    return " ".join(flipped)';
const WORDS = ['load', 'data', 'then', 'test', 'it'];
const FLIPPED = [...WORDS].reverse();
const X = 60;
const CELL = 84;
const GAP = 8;
const SY = 325;
const WY = 440;
const FY = 585;
const RY = 690;
const cx = (i: number) => cellX(X, i, CELL, GAP);
const ALL: Record<number, Tone> = { 0: 'success', 1: 'success', 2: 'success', 3: 'success', 4: 'success' };

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const shown = c.pick({ 0: 0, 2: 1, 3: 5 });
  const moving = s === 2 ? [0] : s === 3 ? [1, 2, 3, 4] : [];

  return (
    <>
      <SceneTitle sub="the words change places, the letters do not">Reverse the words</SceneTitle>
      <CodeBlock x={40} y={125} w={500} lineH={34} code={CODE} focus highlight={c.pick<number[]>({ 0: [], 1: [2], 2: [3], 4: [4], 5: [], 6: [] })} highlightTone={s === 4 ? 'success' : 'accent'} />

      <Box x={X + 220} y={SY} w={440} h={50} mono labelSize="sm" label={'"load data then test it"'} tone={s === 0 ? 'accent' : 'muted'} />

      <Cells values={WORDS} x={X} y={WY} cell={CELL} gap={GAP} label="words" indices={false} highlight={s === 2 ? { 4: 'accent' } : s === 3 ? { 0: 'accent', 1: 'accent', 2: 'accent', 3: 'accent' } : {}} show={s >= 1} delay={s === 1 ? 0.6 : 0} stagger={0.25} />
      <Cells values={FLIPPED.slice(0, shown)} keys={FLIPPED.slice(0, shown)} x={X} y={FY} cell={CELL} gap={GAP} label="flipped" indices={false} highlight={s >= 4 ? ALL : s === 2 ? { 0: 'accent' } : {}} show={s >= 2} delay={moving.length ? 1.4 : 0} stagger={s === 3 ? 0.45 : 0} />
      {moving.map((k, n) => <Travel key={`t${k}`} path={[[cx(4 - k), WY], [cx(k), FY]]} label={FLIPPED[k]} tone="accent" delay={0.4 + (s === 3 ? 0.45 * (n + 1) : 0)} duration={1} absorb />)}

      <Box x={X + 220} y={RY} w={440} h={50} mono labelSize="sm" label={'"it test then data load"'} tone="success" fill="soft" show={s >= 4} delay={s === 4 ? 0.6 : 0} />

      <Label x={640} y={WY} anchor="start" size="sm" tone="muted" wrap={310} show={s === 1} delay={1.5}>a list of 5 words, no spaces left</Label>
      <Label x={640} y={FY} anchor="start" size="sm" tone="muted" wrap={310} show={c.during(2, 3)}>[::-1] reads the list from the last item to the first</Label>
      <Label x={540} y={RY} anchor="start" size="sm" tone="success" wrap={410} show={s === 4} delay={0.8}>one space between the words</Label>

      <Label x={580} y={165} anchor="start" size="sm" mono tone="danger" show={s === 5}>sentence[::-1]</Label>
      <Label x={580} y={220} anchor="start" size="sm" mono tone="danger" show={s === 5} delay={0.5}>{'"ti tset neht atad daol"'}</Label>
      <Label x={580} y={275} anchor="start" size="sm" tone="muted" show={s === 5} delay={0.8}>every letter is reversed too</Label>
      <Label x={580} y={215} anchor="start" size="sm" tone="success" wrap={370} show={s >= 6}>split, reverse the list, join: O(n) time and space</Label>
    </>
  );
}

export default defineChapter({
  title: 'Reverse the order of words in a sentence',
  steps: [
    { caption: 'Turn `"load data then test it"` into `"it test then data load"`. The words swap places, but each word must stay readable.' },
    { caption: 'A string is a row of letters, so first get whole words. `split()` cuts the sentence at the spaces and returns a **list of words**.' },
    {
      caption: '`words[::-1]` makes a reversed copy: it reads the list from the end. The last word, `it`, comes first.',
      checkpoint: {
        prompt: 'words is ["load", "data", "then", "test", "it"]. What is the first item of words[::-1]?',
        options: ['"it"', '"ti"', '"daol"'],
        answer: 0,
        explanation: 'The slice works on a list of words, so whole words move. The letters inside each word are not touched.',
      },
    },
    { caption: 'The other words follow, from right to left. The letters inside each word do not move.', duration: 6500 },
    { caption: '`" ".join(flipped)` glues the words into one string, with a single space between them. That is the answer.', duration: 7000 },
    { caption: 'The trap: slicing the **sentence** instead of the **list**. A string is reversed letter by letter, so `it` turns into `ti`.', duration: 8500 },
    { caption: 'In the interview: split into words, reverse the list, join with a space. Each letter is copied a fixed number of times, so it is **O(n)** for a sentence of n letters.' },
  ],
  Scene,
});
