'use client';
import { Arrow, Box, Cells, Label, SceneTitle, defineChapter, useLessonClock } from '@/lesson';

const SQ = [0, 1, 4, 9, 16];
const LX = 260;
const RX = 740;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const sides = s <= 6;
  // how many items the generator has handed out so far
  const given = c.pick<number>({ 0: 0, 3: 1, 4: 2, 5: 5 });
  const current = s === 3 ? '0' : s === 4 ? '1' : '';
  return (
    <>
      <SceneTitle sub="square brackets build everything now; round brackets hand out one at a time">Generator expressions</SceneTitle>

      {/* left: list comprehension */}
      <Label x={LX} y={175} size="xs" tone="faint" show={sides}>
        list comprehension
      </Label>
      <Label x={LX} y={215} size="sm" mono weight={620} tone="ink" show={sides}>
        {'[n * n for n in range(5)]'}
      </Label>
      <Cells x={LX - 192} y={330} values={SQ} keys={SQ} cell={72} highlight={s === 1 ? { 0: 'accent', 1: 'accent', 2: 'accent', 3: 'accent', 4: 'accent' } : s === 6 ? { 0: 'success', 1: 'success', 2: 'success', 3: 'success', 4: 'success' } : {}} indices={false} show={sides && s >= 1} stagger={0.08} />
      <Label x={LX} y={410} size="sm" tone="accent" wrap={420} show={s === 1}>
        all five computed now and stored in memory
      </Label>
      <Label x={LX} y={410} size="sm" mono tone="success" show={s === 6}>
        {'still [0, 1, 4, 9, 16]'}
      </Label>
      <Label x={LX} y={460} size="sm" tone="success" wrap={420} show={s === 6}>
        a list can be read again and again
      </Label>

      {/* right: generator expression */}
      <Label x={RX} y={175} size="xs" tone="faint" show={sides}>
        generator expression
      </Label>
      <Label x={RX} y={215} size="sm" mono weight={620} tone="info" show={sides}>
        {'g = (n * n for n in range(5))'}
      </Label>
      <Box
        x={RX}
        y={330}
        w={300}
        h={90}
        label="generator"
        sub={given >= 5 ? 'used up' : given > 0 ? `paused after ${given} item${given > 1 ? 's' : ''}` : 'paused, nothing computed'}
        tone={given >= 5 ? 'faint' : 'info'}
        fill="soft"
        glow={s === 2}
        show={sides && s >= 2}
      />
      <Arrow from={[RX, 378]} to={[RX, 440]} tone="info" show={s === 3 || s === 4} />
      <Box x={RX} y={480} w={110} h={64} mono label={current} tone="accent" fill="soft" glow show={s === 3 || s === 4} />
      <Label x={RX + 80} y={480} size="sm" mono tone="accent" anchor="start" show={s === 3 || s === 4}>
        next(g)
      </Label>
      <Label x={RX} y={580} size="sm" tone="muted" wrap={420} show={s === 3}>
        runs just far enough to make one value, then pauses again
      </Label>
      <Label x={RX} y={480} size="md" mono weight={650} tone="success" show={s === 5}>
        {'sum(g)  →  29'}
      </Label>
      <Label x={RX} y={540} size="sm" tone="muted" wrap={420} show={s === 5}>
        4 + 9 + 16: sum continues from where next stopped
      </Label>
      <Label x={RX} y={480} size="md" mono weight={650} tone="danger" show={s === 6}>
        {'list(g)  →  []'}
      </Label>
      <Label x={RX} y={540} size="sm" tone="danger" wrap={420} show={s === 6}>
        one pass only: a used-up generator never rewinds
      </Label>
      <Label x={RX} y={640} size="sm" mono tone="muted" show={s === 4}>
        {'handed out so far: 0, 1'}
      </Label>

      {/* when to use which */}
      <Label x={500} y={220} size="md" weight={620} tone="info" wrap={880} show={s >= 7}>
        generator: use the items once, right away
      </Label>
      <Label x={500} y={285} size="sm" mono tone="info" show={s >= 7}>
        {'sum(n * n for n in range(1_000_000))'}
      </Label>
      <Label x={500} y={335} size="sm" mono tone="info" show={s >= 7}>
        {'any(x > 100 for x in nums)'}
      </Label>
      <Label x={500} y={420} size="sm" tone="muted" wrap={860} show={s >= 7}>
        no million-item list is ever built; any stops at the first match
      </Label>
      <Label x={500} y={530} size="md" weight={620} tone="ink" wrap={880} show={s >= 7}>
        list: keep the results, loop twice, index or take len
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'All at once, or one at a time',
  steps: [
    { caption: 'Two lines that differ only in their brackets. Square brackets make a **list comprehension**; round brackets make a **generator expression**.' },
    { caption: 'The list comprehension runs the whole loop **right now**: all five squares are computed and stored in a list in memory.' },
    { caption: 'The generator expression runs **nothing** yet. It returns a **generator**: a paused loop, like the ones `yield` creates, waiting to be asked for a value.', duration: 8000 },
    { caption: '`next(g)` asks for one item. The generator runs just far enough to compute `0 * 0`, hands out 0, and pauses again. This is **lazy** evaluation.' },
    { caption: 'Another `next(g)` gives 1. Only the current position is kept, never the whole list, so memory stays small however many items there are.' },
    {
      caption: '`sum(g)` asks for the rest, one at a time: 4 + 9 + 16 = **29**. It continues from where `next` stopped, because the generator remembers its place.',
      duration: 8000,
      checkpoint: {
        prompt: 'Next, list(g) asks the same generator again. What does it give?',
        options: ['[0, 1, 4, 9, 16]', '[4, 9, 16]', '[]', 'an error'],
        answer: 2,
        explanation: 'A generator can be consumed only once. sum took the last items, so it is used up and list(g) is an empty list.',
      },
    },
    { caption: '`list(g)` gives `[]`. A generator is **one pass only**: once used up, it never rewinds. The list on the left can be read again and again.', duration: 8000 },
    { caption: 'Choose a generator expression to use items once, straight away: feeding `sum`, `max`, `any` or one `for` loop, especially with big data. Choose a list to keep the results, index them or loop twice.', duration: 9500 },
  ],
  Scene,
});
