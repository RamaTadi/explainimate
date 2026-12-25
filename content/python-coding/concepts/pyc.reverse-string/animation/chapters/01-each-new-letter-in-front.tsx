'use client';
import { Cells, CodeBlock, Label, SceneTitle, Table, Travel, cellX, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones: input letters ink · the letter being read / moved accent · finished result success
 */

const CODE = 'def reverse_slice(s):\n    return s[::-1]\n\ndef reverse_loop(s):\n    result = ""\n    for ch in s:\n        result = ch + result\n    return result';
const S = ['s', 'p', 'a', 'r', 'k'];
const X = 60;
const SY = 525;
const RY = 675;
/** Letters read by the loop after each step. */
const READ: Record<number, number> = { 0: 0, 3: 1, 4: 2, 5: 3, 6: 4, 7: 5 };

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const read = c.pick(READ);
  const looping = c.during(3, 7);
  const i = read - 1;
  const slicing = s === 1;
  const result = slicing ? [...S].reverse() : S.slice(0, read).reverse();
  const before = S.slice(0, Math.max(0, i)).reverse().join('');
  const done = slicing || s >= 8;
  const resultHl: Record<number, Tone> = done ? { 0: 'success', 1: 'success', 2: 'success', 3: 'success', 4: 'success' } : looping ? { 0: 'accent' } : {};
  const watch: [string, string][] = looping
    ? [['ch', `"${S[i]}"`], ['result', `"${before}"`], ['ch + result', `"${S[i]}" + "${before}"`]]
    : [['result', '""']];

  return (
    <>
      <SceneTitle sub={'"spark" should become "kraps"'}>Reverse a string</SceneTitle>
      <CodeBlock x={40} y={125} w={480} lineH={34} code={CODE} highlight={c.pick<number[]>({ 0: [], 1: [2], 2: [5], 3: [6, 7], 8: [8] })} focus />
      <Table columns={['name', 'value']} colW={[190, 200]} rowH={46} x={550} y={171} rows={watch} rowKeys={watch.map(([n]) => n)} label="just before line 7 runs" show={looping} />

      <Cells values={S} x={X} y={SY} label="s" highlight={looping ? { [i]: 'accent' } : {}} dim={looping ? S.map((_, k) => k).filter((k) => k < i) : []} />
      <Travel path={[[cellX(X, 4), SY + 75], [cellX(X, 0), SY + 75]]} label="step -1" tone="accent" delay={0.4} duration={1.8} absorb show={slicing} />

      <Cells key={slicing ? 'slice' : 'loop'} values={result} keys={result} x={X} y={RY} label={slicing ? 's[::-1]' : 'result'} highlight={resultHl} indices={false} show={slicing || s >= 2} delay={slicing ? 0.7 : looping ? 1.3 : 0} stagger={slicing ? 0.35 : 0} />
      {looping && <Travel key={`t${i}`} path={[[cellX(X, i), SY], [cellX(X, 0), RY]]} label={S[i]} tone="accent" delay={0.4} duration={1} absorb />}
      <Label x={X} y={RY} anchor="start" size="md" mono tone="muted" show={s === 2}>{'""'}</Label>

      <Label x={550} y={SY} anchor="start" size="sm" tone="muted" wrap={390} show={slicing}>
        s[start:stop:step] with step -1: read from the last letter to the first
      </Label>
      <Label x={550} y={RY} anchor="start" size="sm" tone="muted" wrap={390} show={c.during(4, 7)} delay={1.3}>
        older letters shift right, the new one takes the front
      </Label>
      <Label x={550} y={SY} anchor="start" size="sm" mono tone="success" weight={650} show={s === 8}>ch + result → kraps</Label>
      <Label x={550} y={RY} anchor="start" size="sm" mono tone="danger" weight={650} show={s === 8} delay={0.6}>result + ch → spark</Label>
      <Label x={550} y={SY} anchor="start" size="sm" tone="success" wrap={390} show={s >= 9}>slicing copies each letter once: O(n)</Label>
      <Label x={550} y={RY} anchor="start" size="sm" tone="warning" wrap={390} show={s >= 9} delay={0.6}>the loop recopies result every time: O(n²)</Label>
    </>
  );
}

export default defineChapter({
  title: 'Each new letter goes in front',
  steps: [
    { caption: 'The task: turn `"spark"` into `"kraps"`. Interviewers usually want two answers: one with slicing, then one without it.' },
    { caption: 'With slicing it is one line. `s[::-1]` takes the whole string with a **step of -1**, so Python reads from the last letter back to the first.' },
    { caption: 'Now without slicing. Start with an empty string called `result`, and read the letters from left to right.' },
    { caption: 'Line 7 is the whole trick: `result = ch + result`. The new letter goes **in front**. First `"s"` joins an empty result.', duration: 7500 },
    { caption: 'Next is `"p"`. It goes in front, so `"s"` moves one place to the right: `"ps"`.', duration: 6500 },
    {
      caption: '`"a"` goes in front of `"ps"`, giving `"aps"`. The first letter read keeps moving towards the end.',
      checkpoint: {
        prompt: 'result is "ps" and the next letter is "a". What is result after line 7?',
        options: ['"psa"', '"aps"', '"spa"'],
        answer: 1,
        explanation: 'ch + result puts the new letter first: "a" + "ps" is "aps".',
      },
    },
    { caption: '`"r"` goes in front: `"raps"`.', duration: 4500 },
    { caption: '`"k"` was the last letter of `s`, so it becomes the first letter of `result`: `"kraps"`.', duration: 6000 },
    { caption: 'Return `"kraps"`. The classic slip is writing the `+` the other way round: `result + ch` adds each letter at the back and simply rebuilds `"spark"`.' },
    { caption: 'A string cannot be changed in place, so each `+` copies everything again: up to **O(n²)** work for n letters. In real code use `s[::-1]`, which is **O(n)**.' },
  ],
  Scene,
});
