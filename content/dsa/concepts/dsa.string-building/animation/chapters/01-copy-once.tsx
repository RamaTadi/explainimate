'use client';
import { Arrow, Box, Cells, CodeBlock, Counter, Label, SceneTitle, defineChapter, useLessonClock } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   s += c (copy every time) danger · list + join (copy once) success
 *   characters copied in this step warning · neutral text muted
 */

const WORD = 'hello'.split('');
const LX = 60; // left lane
const RX = 540; // right lane
const ROW0 = 215;
const ROWH = 62;
const CELL = 42;
const GAP = 4;

const LEFT_CODE = 's = ""\nfor ch in word:\n    s += ch';
const RIGHT_CODE = 'parts = []\nfor ch in word:\n    parts.append(ch)\ns = "".join(parts)';

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const big = s >= 5;
  const summary = s >= 6;

  const leftCopies = c.pick({ 0: 0, 1: 15, 5: 500500 });
  const rightSteps = c.pick({ 0: 0, 3: 5, 4: 10, 5: 2000 });

  if (summary)
    return (
      <>
        <SceneTitle sub="strings are immutable, so stop copying the partial result">Build a string once</SceneTitle>
        <Box x={270} y={330} w={400} h={170} tone="danger" fill="soft" label="s += c in a loop" labelSize="md" sub="copies 1 + 2 + ... + n: O(n²)" />
        <Box x={730} y={330} w={400} h={170} tone="success" fill="soft" label="list + join / builder" labelSize="md" sub="O(1) amortized appends, one copy: O(n)" />
        <Label x={500} y={520} size="sm" tone="muted" wrap={820}>
          Python: parts.append(ch) then "".join(parts)
        </Label>
        <Label x={500} y={570} size="sm" tone="muted" wrap={820}>
          Java: StringBuilder.append(ch) then toString()
        </Label>
        <Label x={500} y={640} size="sm" tone="warning" wrap={820}>
          warning sign: concatenation inside a loop that runs n times
        </Label>
      </>
    );

  return (
    <>
      <SceneTitle sub='building "hello" one character at a time, two ways'>Copy every time, or copy once</SceneTitle>

      <Label x={LX} y={150} anchor="start" size="sm" weight={650} tone="danger">
        s += ch
      </Label>
      <Label x={RX} y={150} anchor="start" size="sm" weight={650} tone="success">
        list, then join
      </Label>
      <Arrow from={[505, 140]} to={[505, 700]} tone="faint" head="none" draw={false} show={!big} />

      <CodeBlock x={LX - 20} y={200} w={420} code={LEFT_CODE} lineH={44} lineNumbers={false} show={s === 0} />
      <CodeBlock x={RX - 20} y={200} w={440} code={RIGHT_CODE} lineH={44} lineNumbers={false} show={s === 0} />

      {/* left: a brand-new, longer string for every += */}
      {!big &&
        WORD.map((_, k) => (
          <Cells key={`row${k}`} values={WORD.slice(0, k + 1)} x={LX} y={ROW0 + k * ROWH} cell={CELL} gap={GAP} indices={false} highlight={Object.fromEntries(WORD.slice(0, k).map((__, i) => [i, 'warning' as const]))} show={s >= 1} delay={0.4 + k * 0.9} stagger={0.03} />
        ))}
      {!big &&
        WORD.map((_, k) => (
          <Label key={`cp${k}`} x={LX + 260} y={ROW0 + k * ROWH} anchor="start" size="xs" mono tone="warning" show={s >= 1} delay={0.6 + k * 0.9}>
            {`${k + 1} copied`}
          </Label>
        ))}
      <Label x={LX} y={ROW0 + 5 * ROWH + 20} anchor="start" size="sm" mono tone="danger" show={s >= 2 && !big}>
        1 + 2 + ... + n ≈ n²/2: O(n²)
      </Label>

      {/* right: references collected in a list, then one join */}
      <Cells values={WORD} keys={WORD.map((_, i) => `p${i}`)} x={RX} y={ROW0 + 25} cell={CELL + 6} gap={10} label="parts (a list)" show={s >= 3 && !big} stagger={0.5} delay={0.3} />
      <Label x={RX} y={ROW0 + 122} anchor="start" size="sm" tone="success" wrap={420} show={s >= 3 && !big} delay={2.8}>
        each append O(1) amortized, nothing copied
      </Label>
      <Arrow from={[RX + 130, ROW0 + 160]} to={[RX + 130, ROW0 + 210]} tone="success" label='"".join(parts)' labelOffset={100} show={s >= 4 && !big} />
      <Cells values={WORD} keys={WORD.map((_, i) => `j${i}`)} x={RX} y={ROW0 + 250} cell={CELL} gap={GAP} indices={false} highlight={{ 0: 'success', 1: 'success', 2: 'success', 3: 'success', 4: 'success' }} show={s >= 4 && !big} delay={0.7} stagger={0.12} />
      <Label x={RX} y={ROW0 + 310} anchor="start" size="sm" tone="success" wrap={420} show={s >= 4 && !big} delay={1.2}>
        one final string: each character copied once
      </Label>

      {big && (
        <>
          <Label x={LX} y={250} anchor="start" size="md" tone="muted">
            now n = 1,000 characters
          </Label>
          <Label x={RX} y={250} anchor="start" size="md" tone="muted">
            same n = 1,000
          </Label>
        </>
      )}

      <Counter x={LX} y={big ? 420 : 620} value={leftCopies} size={big ? 'xl' : 'lg'} anchor="start" tone="danger" label="CHARACTER COPIES" show={s >= 1} />
      <Counter x={RX} y={big ? 420 : 620} value={rightSteps} size={big ? 'xl' : 'lg'} anchor="start" tone="success" label="APPENDS + COPIES" show={s >= 3} />
      <Label x={500} y={620} size="sm" tone="muted" wrap={820} show={big} delay={1.6}>
        about 250 times more work for the same 1,000-character string
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Copy once, not every time',
  steps: [
    { caption: 'Task: build the string "hello" one character at a time. On the left, the obvious way with `s += ch`. On the right, collect the pieces in a list and **join** them once.', duration: 9000 },
    { caption: 'Strings are **immutable**, so `s += ch` cannot extend `s`. It builds a **new** string one character longer and copies every old character into it: 1, then 2, 3, 4, 5 copies.', duration: 10000 },
    {
      caption: 'For n characters that is 1 + 2 + ... + n, about **n²/2** copies: **O(n²)**, just to build a string of length n.',
      checkpoint: {
        prompt: 'Building a string of n characters with s += ch: how many character copies in total?',
        options: ['n: one per character', 'About n²/2: the whole string so far, every time', 'n log n'],
        answer: 1,
        explanation: 'Each += copies everything built so far: 1 + 2 + ... + n = n(n + 1)/2 copies, which grows like n².',
      },
      duration: 8500,
    },
    { caption: 'On the right, `parts.append(ch)` only adds the piece to the end of a list. A list is a dynamic array, so each append is **O(1) amortized** and the partial string is never copied.', duration: 9500 },
    { caption: '`"".join(parts)` adds up the total length, makes the final string **once** and copies each character once. Five appends plus five copies: O(n).', duration: 9000, notes: 'Python can sometimes extend a string in place as an internal optimization, but this is not guaranteed; join is the reliable O(n) choice.' },
    { caption: 'At n = 1,000 the gap is dramatic: about **500,500** character copies on the left against roughly **2,000** steps on the right.', duration: 8000 },
    { caption: 'Java strings are immutable too: use a `StringBuilder`, whose `append` grows a buffer and whose `toString()` builds the string once. The warning sign is concatenation inside a loop.', duration: 9500 },
    { caption: 'Interview answer: strings are immutable, so `s += c` in a loop copies the whole string every time, O(n²). Collect the pieces in a list (O(1) amortized appends) and join once, O(n); in Java, use StringBuilder.', duration: 10500 },
  ],
  Scene,
});
