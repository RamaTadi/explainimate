'use client';
import { Arrow, Box, CodeBlock, Label, SceneTitle, defineChapter, useLessonClock } from '@/lesson';

const SEND_CODE = `def averager():
    total = 0
    count = 0
    avg = None
    while True:
        x = yield avg
        total += x
        count += 1
        avg = total / count
g = averager()
next(g)
g.send(10)
g.send(20)`;

const FROM_CODE = `def inner():
    yield 1
    yield 2
    return 'done'

def outer():
    result = yield from inner()
    print('inner returned', result)
    yield 3

print(list(outer()))`;

interface GenState {
  total: string;
  count: string;
  x: string;
  where: string;
}

const STATES: Record<number, GenState> = {
  0: { total: '—', count: '—', x: '—', where: 'not started' },
  2: { total: '0', count: '0', x: '—', where: 'paused at: x = yield avg' },
  3: { total: '10', count: '1', x: '10', where: 'paused at: x = yield avg' },
  4: { total: '30', count: '2', x: '20', where: 'paused at: x = yield avg' },
};

function Scene() {
  const c = useLessonClock();
  const part1 = c.during(0, 5);
  const part2 = c.at(6);
  const st = c.pick(STATES);
  const sendIn = c.pick<string | null>({ 0: null, 2: 'next(g)', 3: 'send(10)', 4: 'send(20)', 5: null });
  const out = c.pick<string | null>({ 0: null, 2: 'None', 3: '10.0', 4: '15.0', 5: null });
  const lineIn = c.pick<string | null>({ 0: null, 3: 'x = 10', 4: 'x = 20', 5: null });

  // part 2: which hop carries which value
  const up1 = c.pick<string | null>({ 0: null, 7: '1', 8: '2', 9: null });
  const up2 = c.pick<string | null>({ 0: null, 7: '1', 8: '2', 9: null, 10: '3', 11: null });
  const got = c.pick({ 6: '[ ]', 7: '[1]', 8: '[1, 2]', 10: '[1, 2, 3]' });

  return (
    <>
      <SceneTitle sub="send() pushes a value in; yield from hands the work to another generator">send() and yield from</SceneTitle>

      {/* ---------- part 1: send ---------- */}
      <CodeBlock
        x={30}
        y={135}
        w={530}
        lineH={38}
        size="sm"
        code={SEND_CODE}
        show={part1}
        highlight={c.pick({ 0: [6], 2: [10, 11], 3: [12], 4: [13], 5: [11] })}
        highlightTone={c.during(5, 5) ? 'warning' : 'accent'}
        focus
      />
      <Box x={790} y={200} w={340} h={64} label="caller" show={part1} />
      <Box x={790} y={510} w={380} h={230} tag="generator g" fill="surface" tone={c.during(3, 4) ? 'accent' : 'ink'} glow={c.during(3, 3)} show={part1} />
      <Label x={630} y={440} anchor="start" size="sm" mono show={part1}>{`total = ${st.total}`}</Label>
      <Label x={630} y={485} anchor="start" size="sm" mono show={part1}>{`count = ${st.count}`}</Label>
      <Label x={630} y={530} anchor="start" size="sm" mono tone={c.during(3, 4) ? 'accent' : 'ink'} show={part1}>{`x     = ${st.x}`}</Label>
      <Label x={630} y={585} anchor="start" size="sm" tone="muted" show={part1}>{st.where}</Label>

      <Arrow from={[730, 236]} to={[730, 360]} tone="accent" show={part1 && sendIn !== null} />
      <Label x={715} y={308} anchor="end" size="sm" mono weight={620} tone="accent" show={part1 && sendIn !== null}>{sendIn ?? ''}</Label>
      <Arrow from={[860, 360]} to={[860, 236]} tone="success" show={part1 && out !== null} />
      <Label x={875} y={308} anchor="start" size="sm" mono weight={620} tone="success" show={part1 && out !== null}>{out ?? ''}</Label>
      <Label x={790} y={655} size="sm" mono weight={620} tone="accent" show={part1 && lineIn !== null}>{lineIn ? `the paused yield became ${lineIn.slice(4)}` : ''}</Label>

      <Label x={790} y={700} size="sm" weight={620} tone="muted" wrap={380} show={c.during(0, 1)}>
        yield hands a value out, and can also receive one
      </Label>
      <Label x={500} y={700} size="sm" mono weight={620} tone="danger" wrap={900} show={c.during(5, 5)}>
        {"fresh generator: g.send(10) → TypeError (no yield to land on)"}
      </Label>

      {/* ---------- part 2: yield from ---------- */}
      <CodeBlock
        x={30}
        y={135}
        w={560}
        lineH={40}
        size="sm"
        code={FROM_CODE}
        show={part2}
        highlight={c.pick({ 6: [7], 7: [2], 8: [3], 9: [4, 7, 8], 10: [9], 11: [7] })}
        highlightTone={c.during(9, 9) ? 'success' : 'accent'}
        focus={!c.at(11)}
      />
      <Box x={800} y={200} w={300} h={64} label="caller: list(...)" show={part2} />
      <Box x={800} y={370} w={300} h={64} label="outer()" mono tone={c.during(9, 10) ? 'accent' : 'ink'} show={part2} />
      <Box x={800} y={540} w={300} h={64} label="inner()" mono tone={c.during(7, 8) ? 'accent' : c.at(10) ? 'faint' : 'ink'} glow={c.during(7, 8)} show={part2} />
      <Arrow from={[800, 508]} to={[800, 402]} tone="accent" show={part2 && up1 !== null} />
      <Label x={820} y={455} anchor="start" size="sm" mono weight={620} tone="accent" show={part2 && up1 !== null}>{up1 ?? ''}</Label>
      <Arrow from={[800, 338]} to={[800, 232]} tone="accent" show={part2 && up2 !== null} />
      <Label x={820} y={285} anchor="start" size="sm" mono weight={620} tone="accent" show={part2 && up2 !== null}>{up2 ?? ''}</Label>
      <Label x={800} y={640} size="sm" mono weight={620} tone="success" show={part2}>{`caller has: ${got}`}</Label>
      <Label x={800} y={455} size="sm" mono weight={620} tone="success" show={c.during(9, 9)}>{"return 'done' → result"}</Label>
      <Label x={500} y={700} size="sm" weight={620} tone="accent" wrap={900} show={c.at(11)}>
        send() through outer goes straight to inner too
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Values in, and values through',
  steps: [
    { caption: 'So far a generator was one-way: `next()` pulls a value **out** at each `yield`. But `yield` is also an **expression**: in `x = yield avg`, it hands out `avg` and, when resumed, produces a value of its own.' },
    { caption: 'The caller can choose that value with `g.send(value)`. This `averager` keeps a running average of whatever numbers are sent in.' },
    { caption: '`next(g)` starts the generator. It runs the setup lines, reaches the first `yield`, hands out `avg`, which is `None`, and **pauses**. This first step is called **priming**.' },
    {
      caption: '`g.send(10)`: the paused `yield` becomes 10, so `x = 10`. The loop adds it, computes the average, reaches `yield` again and hands out **10.0**. That is what `send` returns.',
      duration: 9000,
      checkpoint: {
        prompt: 'The generator is paused at `x = yield avg`. What does `g.send(10)` return?',
        options: ['None', '10', '10.0', 'Nothing: send only pushes in'],
        answer: 2,
        explanation: 'x becomes 10, the loop updates the average to 10.0 and pauses at the next yield, handing out 10.0. send() returns the next yielded value.',
      },
    },
    { caption: '`g.send(20)`: now `x = 20`, total 30, count 2, and `send` returns **15.0**. Values travel both ways through the same `yield`.' },
    { caption: 'Why prime first? A fresh generator has not reached any `yield` yet, so a sent value has nowhere to land. `g.send(10)` on a fresh generator raises `TypeError`; start it with `next(g)`.' },
    { caption: 'Now the second tool. `outer` contains `yield from inner()`: it **delegates** to another generator, handing the work to it until it is done.' },
    { caption: '`inner` yields 1. It goes **straight through** `outer` to the caller, as if `outer` had yielded it itself.' },
    { caption: '`inner` yields 2, and it passes through the same way. The caller never needs to know `inner` exists.' },
    {
      caption: '`inner` finishes with `return \'done\'`. That return value becomes the value of the whole `yield from` expression, so `result` is `\'done\'`, and `outer` prints it.',
      duration: 8500,
      checkpoint: {
        prompt: 'After `inner` finishes, what is `result` in `result = yield from inner()`?',
        options: ['None', "'done'", '[1, 2]', '2'],
        answer: 1,
        explanation: "yield from evaluates to the inner generator's return value, here 'done'. The yielded values 1 and 2 went out to the caller.",
      },
    },
    { caption: '`outer` carries on and yields 3 itself. The caller collected `[1, 2, 3]` without ever talking to `inner` directly.' },
    { caption: 'Values sent in with `send()` pass through `yield from` to `inner` as well. In short: `send` pushes a value in at the paused `yield`, and `yield from` delegates, passing values out and in and returning the inner result.' },
  ],
  Scene,
});
