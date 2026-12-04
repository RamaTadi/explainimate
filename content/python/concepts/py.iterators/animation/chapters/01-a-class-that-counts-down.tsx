'use client';
import { Box, Cells, CodeBlock, Label, SceneTitle, defineChapter, useLessonClock } from '@/lesson';

const CODE = `class Countdown:
    def __init__(self, start):
        self.n = start
    def __iter__(self):
        return self
    def __next__(self):
        if self.n == 0:
            raise StopIteration
        value = self.n
        self.n -= 1
        return value

for x in Countdown(3):
    print(x)`;

const RX = 790;

function Scene() {
  const c = useLessonClock();
  const highlight = c.pick<number[]>({ 0: [13, 14], 1: [4, 5], 2: [6, 9, 10, 11], 3: [9, 10, 11], 4: [7], 5: [7, 8], 6: [4, 6], 7: [4, 5] });
  const n = c.pick({ 0: 3, 2: 2, 3: 0 });
  const printed = c.pick<number[]>({ 0: [], 2: [3], 3: [3, 2, 1] });
  const call = c.pick({ 0: '', 1: 'iter(obj) → __iter__', 2: 'next(obj) → __next__' });
  const callNote = c.pick({ 0: '', 1: 'returns self: the object is its own iterator', 2: 'returns 3, then self.n becomes 2', 3: 'laps 2 and 3 return 2, then 1', 4: 'fourth lap: self.n is 0' });
  return (
    <>
      <SceneTitle sub="__iter__ and __next__ make a class work in a for loop">Writing an iterator</SceneTitle>
      <CodeBlock x={30} y={140} w={540} code={CODE} lineH={36} highlight={highlight} focus={!c.during(6, 6)} />

      {/* the object and its state */}
      <Label x={RX} y={170} size="sm" tone="faint">
        the Countdown object
      </Label>
      <Box x={RX} y={230} w={300} h={80} mono label={`self.n = ${n}`} tone={c.during(2, 4) ? 'accent' : 'ink'} fill="soft" glow={c.during(2, 2)} />

      {/* what the for loop calls */}
      <Label x={RX} y={320} size="sm" tone="faint" show={c.during(1, 4)}>
        the for loop calls
      </Label>
      <Label x={RX} y={360} size="sm" mono weight={620} tone="accent" show={c.during(1, 4)}>
        {call}
      </Label>
      <Label x={RX} y={410} size="sm" tone="muted" wrap={340} show={c.during(1, 4)}>
        {callNote}
      </Label>

      {/* printed values */}
      <Label x={RX} y={470} size="sm" tone="faint" show={c.during(0, 5)}>
        printed
      </Label>
      <Cells values={printed} keys={printed} x={RX - 114} y={530} indices={false} highlight={c.at(3) ? { 0: 'success', 1: 'success', 2: 'success' } : {}} show={c.during(0, 5)} />

      {/* StopIteration */}
      <Box x={RX} y={370} w={320} h={70} label="raise StopIteration" mono labelSize="sm" tone="danger" fill="soft" glow show={c.during(5, 5)} />
      <Label x={RX} y={640} size="sm" weight={620} tone="success" wrap={340} show={c.during(5, 5)}>
        the loop catches it and ends quietly
      </Label>

      {/* the protocol */}
      <Box x={RX} y={350} w={370} h={90} mono labelSize="sm" label="__iter__" sub="return the iterator (self)" tone="accent" fill="soft" show={c.during(6, 6)} />
      <Box x={RX} y={480} w={370} h={90} mono labelSize="sm" label="__next__" sub="next item, or StopIteration" tone="accent" fill="soft" show={c.during(6, 6)} />
      <Label x={RX} y={600} size="sm" weight={620} tone="ink" wrap={400} show={c.during(6, 6)}>
        both methods = an iterator
      </Label>

      {/* used up */}
      <Label x={RX} y={350} size="sm" mono tone="muted" show={c.at(7)}>
        {'c = Countdown(2)'}
      </Label>
      <Label x={RX} y={410} size="sm" mono tone="success" show={c.at(7)}>
        {'list(c)  →  [2, 1]'}
      </Label>
      <Label x={RX} y={460} size="sm" mono tone="danger" show={c.at(7)}>
        {'list(c)  →  []'}
      </Label>
      <Label x={RX} y={550} size="sm" tone="muted" wrap={340} show={c.at(7)}>
        the position stays at the end: one object, one trip
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'A class that counts down',
  steps: [
    { caption: '`for x in Countdown(3)` prints 3, 2, 1. Countdown is our own class, not a list. What makes a `for` loop accept it? Two special methods.' },
    { caption: 'First the loop calls `iter()` on the object, which runs **`__iter__`**. It must return an iterator: here the object itself, so it returns `self`.' },
    { caption: 'Then, every lap, the loop calls `next()`, which runs **`__next__`**. It saves `self.n` (3), lowers `self.n` to 2 and returns 3. That value becomes `x` and is printed.', duration: 8500 },
    { caption: 'Laps two and three do the same: they return 2 and then 1. The object remembers its position in its own attribute, and now `self.n` is 0.' },
    { caption: 'The loop calls `next()` a fourth time. `self.n` is 0, so the `if` test is true.' },
    {
      caption: '`__next__` raises **`StopIteration`**. It is not a crash: it is the agreed signal for "no more items". The `for` loop catches it and stops quietly.',
      duration: 7500,
      checkpoint: {
        prompt: 'What happens on the fourth call to __next__?',
        options: ['It returns 0 and the loop prints 0', 'It raises StopIteration and the loop ends quietly', 'The program crashes with an error'],
        answer: 1,
        explanation: '__next__ raises StopIteration, the agreed "no more items" signal. The for loop catches it and simply stops.',
      },
    },
    { caption: 'That is the whole recipe. **`__iter__`** returns the iterator; **`__next__`** returns the next item or raises `StopIteration`. A class with both is an **iterator**.', duration: 8000 },
    { caption: 'One consequence: the position lives on the object, so it gets used up. After one full trip `self.n` is 0, and a second `list(c)` gives `[]`. To loop again, create a new Countdown.' },
  ],
  Scene,
});
