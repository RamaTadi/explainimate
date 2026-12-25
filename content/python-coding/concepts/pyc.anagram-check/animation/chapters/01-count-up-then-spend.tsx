'use client';
import { Cells, CodeBlock, Label, SceneTitle, Table, Travel, cellX, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones: letters of a info · the letter of b being spent accent · used up / anagram success · mismatch danger
 */

const CODE = 'def is_anagram(a, b):\n    if len(a) != len(b):\n        return False\n    counts = Counter(a)\n    for ch in b:\n        if counts[ch] == 0:\n            return False\n        counts[ch] -= 1\n    return True';
const A = ['s', 't', 'a', 't', 'e'];
const B = ['t', 'a', 's', 't', 'e'];
const ASSET = ['a', 's', 's', 'e', 't'];
const LETTERS = ['s', 't', 'a', 'e'];
const COUNTS: Record<number, number[]> = {
  0: [1, 2, 1, 1],
  3: [1, 1, 1, 1],
  4: [0, 1, 0, 1],
  5: [0, 0, 0, 1],
  6: [0, 0, 0, 0],
  8: [0, 2, 0, 1],
  9: [0, 0, 0, 0],
};
/** Indexes of b that are spent in each step. */
const SPEND: Record<number, number[]> = { 0: [], 3: [0], 4: [1, 2], 5: [3], 6: [4], 7: [] };
const X = 60;
const AY = 550;
const BY = 685;
const CELL = 64;
const TX = 560;
const TY = 170;
const RH = 48;
const rowMid = (k: number) => TY + RH * (k + 1) + RH / 2;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const trap = s === 8;
  const b = trap ? ASSET : B;
  const counts = c.pick(COUNTS);
  const spend = c.pick(SPEND);
  const spending = c.during(3, 6);
  const rows = LETTERS.map((l, k) => [`"${l}"`, counts[k] ?? 0]);
  const rowHl: Record<number, Tone> = {};
  if (spending) for (const i of spend) rowHl[LETTERS.indexOf(b[i] ?? '')] = 'accent';
  if (s === 7 || s >= 9) for (let k = 0; k < 4; k++) rowHl[k] = 'success';
  if (trap) rowHl[0] = 'danger';
  const bHl: Record<number, Tone> = {};
  if (spending) for (const i of spend) bHl[i] = 'accent';
  if (s === 7 || s >= 9) for (let k = 0; k < 5; k++) bHl[k] = 'success';
  if (trap) bHl[2] = 'danger';
  const first = spend[0] ?? 0;

  return (
    <>
      <SceneTitle sub="same letters, same number of each, any order">Anagram check</SceneTitle>
      <CodeBlock
        x={40} y={125} w={470} lineH={33} code={CODE} focus
        highlight={c.pick<number[]>({ 0: [], 1: [2], 2: [4], 3: [5, 6, 8], 7: [9], 8: [6, 7], 9: [] })}
        highlightTone={trap ? 'danger' : s === 7 ? 'success' : 'accent'}
      />
      <Table columns={['letter', 'left']} colW={[150, 150]} rowH={RH} x={TX} y={TY} label="counts" rows={rows} rowKeys={rows.map((r) => r.join())} highlightRows={rowHl} show={s >= 2} stagger={0} delay={s === 2 || spending ? 1.6 : 0} />

      <Cells values={A} x={X} y={AY} cell={CELL} label="a" indices={false} highlight={s === 2 ? { 0: 'info', 1: 'info', 2: 'info', 3: 'info', 4: 'info' } : {}} dim={s >= 3 ? [0, 1, 2, 3, 4] : []} />
      <Cells key={trap ? 'asset' : 'taste'} values={b} x={X} y={BY} cell={CELL} label="b" indices={false} highlight={bHl} dim={spending ? [0, 1, 2, 3, 4].filter((k) => k < first) : trap ? [0, 1] : []} />

      {s === 2 && A.map((l, i) => <Travel key={`a${i}`} path={[[cellX(X, i, CELL), AY], [TX + 170, rowMid(LETTERS.indexOf(l))]]} label={l} tone="info" delay={0.3 + i * 0.12} duration={1} absorb />)}
      {spending && spend.map((i, n) => <Travel key={`b${i}`} path={[[cellX(X, i, CELL), BY], [TX + 170, rowMid(LETTERS.indexOf(b[i] ?? ''))]]} label={b[i]} tone="accent" delay={0.4 + n * 0.25} duration={1} absorb />)}
      {trap && <Travel path={[[cellX(X, 2, CELL), BY], [TX + 170, rowMid(0)]]} label="s" tone="danger" delay={0.5} duration={1.1} absorb />}

      <Label x={460} y={(AY + BY) / 2} anchor="start" size="sm" tone="success" show={s === 1}>5 letters each: keep going</Label>
      <Label key={`m${s}`} x={460} y={BY} anchor="start" size="sm" tone="accent" wrap={490} show={spending} delay={1.6}>
        {s === 3 ? '"t": 2 left, now 1' : s === 4 ? '"a" and "s": 1 left, now 0' : s === 5 ? '"t": 1 left, now 0' : '"e": 1 left, now 0'}
      </Label>
      <Label x={460} y={BY} anchor="start" size="sm" tone="success" weight={650} show={s === 7}>all letters used up: return True</Label>
      <Label x={460} y={BY} anchor="start" size="sm" tone="danger" weight={650} show={trap} delay={1.6}>{'no "s" left: return False'}</Label>
      <Label x={460} y={AY} anchor="start" size="sm" mono tone="danger" show={trap} delay={2}>{'set(a) == set(b) → True'}</Label>
      <Label x={460} y={AY} anchor="start" size="sm" tone="success" wrap={490} show={s >= 9}>counting: O(n) time</Label>
      <Label x={460} y={BY} anchor="start" size="sm" tone="muted" wrap={490} show={s >= 9} delay={0.3}>sorting both words: O(n log n) time</Label>
    </>
  );
}

export default defineChapter({
  title: 'Check whether two words are anagrams',
  steps: [
    { caption: 'Two words are **anagrams** if one uses exactly the letters of the other, in any order. Are `state` and `taste` anagrams?' },
    { caption: 'A quick test first: words of different lengths can never be anagrams. Both have 5 letters, so we go on.', duration: 7000 },
    { caption: '`Counter(a)` counts the letters of `state`. A **Counter** is a dictionary from each item to how often it appears. There are two t and one of each other letter.' },
    { caption: 'Now **spend** the letters with the second word. It starts with t. Two are left, so take one away.', duration: 7000 },
    { caption: 'Next come a and s. One of each is available, and both drop to 0.', duration: 6500 },
    {
      caption: 'A second t. One was still left, so this is fine. Now t is at 0.',
      checkpoint: {
        prompt: 'The word "taste" now brings its second t. How many t are left in counts at this moment?',
        options: ['0, so return False', '1, so it can be spent', '2, nothing was spent'],
        answer: 1,
        explanation: 'state has two t. The first t of taste used one of them, so one is left.',
      },
    },
    { caption: 'e takes the last letter.', duration: 4500 },
    { caption: 'Every letter of `taste` was available, and the lengths are equal, so nothing is left over. Return **True**.', duration: 7000 },
    { caption: 'The trap is comparing sets. `state` and `asset` have the same **different** letters, but `asset` needs two s. When its second s comes, none is left: **False**.', duration: 11000 },
    { caption: 'In the interview: counting is **O(n)** for words of n letters. Comparing the sorted letters is shorter to write and also correct, but sorting takes O(n log n).' },
  ],
  Scene,
});
