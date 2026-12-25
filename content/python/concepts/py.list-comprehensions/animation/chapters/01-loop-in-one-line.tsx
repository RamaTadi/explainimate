'use client';
import { Arrow, Box, Cells, CodeBlock, Label, SceneTitle, defineChapter, useLessonClock } from '@/lesson';
import type { Tone } from '@/lesson';

const LOOP = `squares = []
for n in nums:
    if n % 2 == 1:
        squares.append(n * n)`;

// One character of mono 'md' text is ~18 units wide.
const CH = 18;
const X0 = 95;
const SEGS: { text: string; at: number; tone: Tone; tag: string }[] = [
  { text: 'squares = [', at: 0, tone: 'muted', tag: '' },
  { text: 'n * n', at: 11, tone: 'accent', tag: 'expression' },
  { text: 'for n in nums', at: 17, tone: 'info', tag: 'loop' },
  { text: 'if n % 2 == 1', at: 31, tone: 'warning', tag: 'filter (optional)' },
  { text: ']', at: 44, tone: 'muted', tag: '' },
];

const NUMS = [1, 2, 3, 4, 5];
const SRC_X = 500 - (5 * 78 - 6) / 2;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const lineY = s >= 2 ? 190 : 480;
  // which source item is travelling, and where it is
  const item = c.pick<number | null>({ 0: null, 2: 0, 3: 1, 4: null });
  const val = item === null ? null : (NUMS[item] ?? null);
  const passes = val !== null && val % 2 === 1;
  const result = c.pick<number[]>({ 0: [], 2: [1], 5: [1, 9, 25] });
  const shownResult = s === 6 ? [1, 4, 9, 16, 25] : result;
  const pipe = s >= 2 && s <= 6;
  return (
    <>
      <SceneTitle sub="build a new list in one line: loop, filter, transform">List comprehensions</SceneTitle>
      <CodeBlock x={30} y={150} w={520} lineNumbers={false} code={LOOP} highlight={s === 1 ? [2, 3, 4] : []} focus={s === 1} show={s <= 1} />
      <Label x={780} y={240} size="sm" tone="muted" wrap={380} show={s === 0}>
        start empty, loop, check, append: four lines of bookkeeping
      </Label>

      {SEGS.map((g) => (
        <Label key={g.text} x={X0 + (s === 6 && g.text === ']' ? 30 : g.at) * CH} y={lineY} size="md" mono weight={620} anchor="start" tone={g.tone} show={s >= 1 && s <= 6 && (s !== 6 || g.tone !== 'warning')}>
          {g.text}
        </Label>
      ))}
      {SEGS.filter((g) => g.tag).map((g) => (
        <Label key={g.tag} x={X0 + (g.at + g.text.length / 2) * CH} y={lineY + 50} size="xs" tone={g.tone} show={s === 1}>
          {g.tag}
        </Label>
      ))}
      <Label x={500} y={620} size="sm" weight={620} tone="muted" wrap={880} show={s === 1}>
        read it as: for each n in nums, if n is odd, keep n * n
      </Label>

      {/* pipeline */}
      <Cells x={SRC_X} y={300} values={NUMS} keys={NUMS} cell={72} highlight={item !== null ? { [item]: passes ? 'accent' : 'danger' } : {}} label="nums" indices={false} show={pipe} />
      <Box x={500} y={430} w={320} h={64} mono labelSize="sm" label={s === 6 ? 'no filter: keep all' : 'if n % 2 == 1'} tone={s === 6 ? 'faint' : 'warning'} fill="soft" show={pipe} />
      <Box x={500} y={540} w={320} h={64} mono labelSize="sm" label="n * n" tone="accent" fill="soft" show={pipe} />
      <Arrow from={[500, 340]} to={[500, 396]} tone="muted" show={pipe} />
      <Arrow from={[500, 464]} to={[500, 506]} tone={item !== null && !passes ? 'faint' : 'muted'} show={pipe} />
      <Arrow from={[500, 574]} to={[500, 618]} tone="muted" show={pipe} />
      <Label x={720} y={430} size="sm" mono weight={620} tone={passes ? 'success' : 'danger'} anchor="start" show={item !== null}>
        {val === null ? '' : passes ? `${val} is odd: pass` : `${val} is even: skip`}
      </Label>
      <Label x={720} y={540} size="sm" mono weight={620} tone="accent" anchor="start" show={passes}>
        {val === null ? '' : `${val} * ${val} = ${val * val}`}
      </Label>
      <Label x={180} y={660} size="sm" mono tone="success" anchor="end" show={pipe}>
        squares
      </Label>
      <Cells x={200} y={660} values={shownResult} keys={shownResult.map((_, i) => i)} cell={72} highlight={s === 5 ? { 0: 'success', 1: 'success', 2: 'success' } : {}} indices={false} show={pipe && shownResult.length > 0} />

      <Label x={500} y={300} size="md" weight={620} tone="success" wrap={860} show={s >= 7}>
        comprehension: building a list, logic fits on one line
      </Label>
      <Label x={500} y={400} size="md" weight={620} tone="info" wrap={860} show={s >= 7}>
        regular loop: long or multi-step work, or side effects like printing and saving
      </Label>
      <Label x={500} y={520} size="sm" mono tone="muted" show={s >= 7}>
        {'[expression for item in items if condition]'}
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'A loop in one line',
  steps: [
    { caption: 'A common job: build a new list from an old one. With a loop you start an empty list, walk over `nums`, check each item and `append` the ones you want, squared.' },
    { caption: 'A **list comprehension** says the same thing in one line, inside square brackets: the **expression** `n * n`, the loop `for n in nums`, and an optional **filter** `if n % 2 == 1`.', duration: 9000 },
    { caption: 'Watch items flow through. The first item, 1, passes the filter because it is odd, so the expression turns it into 1 and it goes into the new list.' },
    { caption: 'The next item, 2, is even. It fails the filter and is skipped: the expression never runs for it.' },
    {
      caption: '3, 4 and 5 go through the same way. The new list so far holds 1.',
      checkpoint: {
        prompt: 'What is [n * n for n in [1, 2, 3, 4, 5] if n % 2 == 1]?',
        options: ['[1, 4, 9, 16, 25]', '[1, 9, 25]', '[4, 16]', '[1, 3, 5]'],
        answer: 1,
        explanation: 'Only the odd numbers 1, 3 and 5 pass the filter, and each is squared: 1, 9 and 25.',
      },
    },
    { caption: 'The result is `[1, 9, 25]`, a brand-new list. The original `nums` is unchanged. The comprehension did the empty list and the `append` for you.', duration: 8000 },
    { caption: 'The filter is optional. Without it every item is kept: `[n * n for n in nums]` gives `[1, 4, 9, 16, 25]`.' },
    { caption: 'Use a comprehension when you are building a list and the logic fits on one line. Use a regular loop for long, multi-step work or for side effects such as printing.' },
  ],
  Scene,
});
