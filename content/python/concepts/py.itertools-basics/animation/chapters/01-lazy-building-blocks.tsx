'use client';
import { Arrow, Box, Cells, Label, SceneTitle, defineChapter, useLessonClock } from '@/lesson';
import type { Tone } from '@/lesson';

const CELL = 72;
const rowW = (n: number) => n * (CELL + 6) - 6;
const leftFor = (n: number) => 500 - rowW(n) / 2;

const CODE: Record<number, string> = {
  1: 'chain([1, 2], [3, 4, 5])',
  2: 'count()   →   0, 1, 2, 3, ... forever',
  3: 'islice(count(), 5)',
  4: 'groupby("aaabcc")',
  5: 'groupby("aaba")',
  7: 'product("ab", [1, 2])',
};

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const code = s >= 1 && s <= 7 ? c.pick(CODE) : '';
  const COUNT = ['0', '1', '2', '3', '4', '5', '6', '…'];
  const groupsA: { k: string; n: number; tone: Tone }[] = [
    { k: 'a', n: 3, tone: 'accent' },
    { k: 'b', n: 1, tone: 'info' },
    { k: 'c', n: 2, tone: 'success' },
  ];
  const groupsB: { k: string; n: number; tone: Tone }[] = [
    { k: 'a', n: 2, tone: 'accent' },
    { k: 'b', n: 1, tone: 'info' },
    { k: 'a', n: 1, tone: 'accent' },
  ];
  const groups = s === 4 ? groupsA : s === 6 ? groupsB : [];
  return (
    <>
      <SceneTitle sub="ready-made lazy tools for streams of items">itertools</SceneTitle>

      {/* intro */}
      {['chain', 'islice', 'groupby', 'product'].map((n, i) => (
        <Box key={n} x={200 + i * 200} y={330} w={170} h={70} mono labelSize="sm" label={n} tone="accent" fill="soft" show={s === 0} delay={i * 0.06} />
      ))}
      <Label x={500} y={470} size="sm" weight={620} tone="muted" wrap={860} show={s === 0}>
        each takes iterables and returns a lazy iterator: items are made one at a time, only when asked
      </Label>
      <Label x={500} y={560} size="sm" mono tone="muted" show={s === 0}>
        from itertools import chain, islice, groupby, product, count
      </Label>

      <Label x={500} y={195} size="md" mono weight={620} tone="accent" show={s >= 1 && s <= 7}>
        {code}
      </Label>

      {/* chain */}
      <Cells x={200} y={320} values={[1, 2]} keys={['a1', 'a2']} indices={false} label="a" show={s === 1} />
      <Cells x={560} y={320} values={[3, 4, 5]} keys={['b3', 'b4', 'b5']} highlight={{ 0: 'info', 1: 'info', 2: 'info' }} indices={false} label="b" show={s === 1} />
      <Arrow from={[500, 370]} to={[500, 440]} tone="muted" show={s === 1} />
      <Cells x={leftFor(5)} y={490} values={[1, 2, 3, 4, 5]} keys={['o1', 'o2', 'o3', 'o4', 'o5']} highlight={{ 2: 'info', 3: 'info', 4: 'info' }} indices={false} show={s === 1} stagger={0.1} />
      <Label x={500} y={580} size="sm" tone="muted" wrap={860} show={s === 1}>
        one stream: all of a, then all of b; no combined list is built
      </Label>

      {/* count + islice */}
      <Cells x={leftFor(8)} y={320} values={COUNT} keys={COUNT} highlight={s === 3 ? { 0: 'success', 1: 'success', 2: 'success', 3: 'success', 4: 'success' } : {}} dim={s === 3 ? [5, 6, 7] : []} indices={false} show={s === 2 || s === 3} />
      <Label x={500} y={430} size="sm" mono tone="danger" show={s === 2}>
        {'count()[:5]  →  TypeError: no positions to slice'}
      </Label>
      <Label x={500} y={490} size="sm" mono tone="danger" show={s === 2}>
        {'list(count())  →  never finishes'}
      </Label>
      <Arrow from={[500, 365]} to={[500, 440]} tone="success" show={s === 3} />
      <Cells x={leftFor(5)} y={490} values={[0, 1, 2, 3, 4]} keys={['i0', 'i1', 'i2', 'i3', 'i4']} highlight={{ 0: 'success', 1: 'success', 2: 'success', 3: 'success', 4: 'success' }} indices={false} show={s === 3} stagger={0.1} />
      <Label x={500} y={580} size="sm" tone="success" wrap={860} show={s === 3}>
        asks for exactly five items, then stops: the endless stream is never finished
      </Label>

      {/* groupby */}
      <Cells
        x={leftFor(s >= 5 ? 4 : 6)}
        y={320}
        values={s >= 5 ? ['a', 'a', 'b', 'a'] : ['a', 'a', 'a', 'b', 'c', 'c']}
        keys={s >= 5 ? ['g0', 'g1', 'g2', 'g3'] : ['f0', 'f1', 'f2', 'f3', 'f4', 'f5']}
        highlight={s === 4 ? { 0: 'accent', 1: 'accent', 2: 'accent', 3: 'info', 4: 'success', 5: 'success' } : s === 6 ? { 0: 'accent', 1: 'accent', 2: 'info', 3: 'accent' } : {}}
        indices={false}
        show={s >= 4 && s <= 6}
      />
      <Arrow from={[500, 365]} to={[500, 425]} tone="muted" show={s === 4 || s === 6} />
      {groups.map((g, i) => (
        <Box key={`${s}-${i}`} x={500 + (i - 1) * 220} y={480} w={180} h={70} mono labelSize="sm" label={`'${g.k}' × ${g.n}`} tone={g.tone} fill="soft" glow={s === 6 && i === 2} delay={i * 0.12} />
      ))}
      <Label x={500} y={480} size="md" mono weight={650} tone="accent" show={s === 5}>
        groups: ?
      </Label>
      <Label x={500} y={580} size="sm" tone="muted" wrap={860} show={s === 4}>
        a new group starts every time the value changes
      </Label>
      <Label x={500} y={580} size="sm" tone="warning" wrap={860} show={s === 6}>
        only consecutive items group together: sort first to gather all equal ones
      </Label>

      {/* product */}
      {['a', 'b'].map((r, ri) =>
        [1, 2].map((col, ci) => (
          <Box key={`${r}${col}`} x={440 + ci * 200} y={340 + ri * 100} w={170} h={70} mono labelSize="sm" label={`('${r}', ${col})`} tone="accent" fill="soft" show={s === 7} delay={(ri * 2 + ci) * 0.1} />
        )),
      )}
      <Label x={300} y={340} size="sm" mono tone="muted" show={s === 7}>
        a
      </Label>
      <Label x={300} y={440} size="sm" mono tone="muted" show={s === 7}>
        b
      </Label>
      <Label x={440} y={270} size="sm" mono tone="muted" show={s === 7}>
        1
      </Label>
      <Label x={640} y={270} size="sm" mono tone="muted" show={s === 7}>
        2
      </Label>
      <Label x={500} y={570} size="sm" tone="muted" wrap={860} show={s === 7}>
        every item of the first paired with every item of the second, like two nested for loops
      </Label>

      {/* summary */}
      <Label x={500} y={230} size="md" mono tone="ink" show={s === 8}>
        {'chain  →  join iterables end to end'}
      </Label>
      <Label x={500} y={300} size="md" mono tone="ink" show={s === 8}>
        {'islice →  first n items, even if endless'}
      </Label>
      <Label x={500} y={370} size="md" mono tone="ink" show={s === 8}>
        {'groupby → runs of equal neighbours'}
      </Label>
      <Label x={500} y={440} size="md" mono tone="ink" show={s === 8}>
        {'product → every combination'}
      </Label>
      <Label x={500} y={560} size="sm" weight={620} tone="accent" wrap={860} show={s === 8}>
        all lazy: nothing is computed until you loop, and each result can be looped over once
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Lazy building blocks',
  steps: [
    { caption: '`itertools` is a standard module of small tools for **streams of items**. Each takes iterables and returns a lazy iterator: like a generator, it produces items one at a time, only when asked.' },
    { caption: '`chain(a, b)` walks through all of `a`, then all of `b`, as one stream. Unlike `a + b`, it never builds a combined list.' },
    { caption: '`count()` produces 0, 1, 2, … forever. How do you take just the first five? A generator has no positions, so `[:5]` fails, and `list(count())` would never finish.', duration: 9000 },
    { caption: '`islice(count(), 5)` asks for exactly five items and then stops: 0, 1, 2, 3, 4. The endless stream is never run to the end.', duration: 8000 },
    { caption: '`groupby` walks the items and starts a **new group every time the value changes**. `"aaabcc"` gives three groups: three a\'s, one b, two c\'s.' },
    {
      caption: 'Now `groupby("aaba")`: two a\'s, a b, then another a.',
      checkpoint: {
        prompt: 'Which group keys does groupby("aaba") give?',
        options: ["'a', 'b'", "'a', 'b', 'a'", "'a', 'a', 'b', 'a'"],
        answer: 1,
        explanation: 'A new group starts each time the value changes: aa, then b, then a again. groupby only groups consecutive equal items.',
      },
    },
    { caption: 'Three groups: a, b, a. `groupby` only joins **consecutive** equal items, so the last a starts a new group. To gather all equal items together, **sort first**.', duration: 9000 },
    { caption: '`product("ab", [1, 2])` pairs every item of the first with every item of the second: four pairs, the same as two nested `for` loops. Handy for trying every combination.' },
    { caption: 'Four tools, one idea: they build lazy streams. Nothing is computed until you loop or call `list()`, which is why they handle huge or endless data, and why each result can be looped over only once.', duration: 9500 },
  ],
  Scene,
});
