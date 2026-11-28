'use client';
import { Arrow, Box, Callout, CodeBlock, Label, SceneTitle, codeLineY, defineChapter, useLessonClock } from '@/lesson';

const CODE = `def append_to(item, bucket=[]):
    bucket.append(item)
    return bucket

print(append_to(1))
print(append_to(2))
print(append_to(3))`;

function Scene() {
  const c = useLessonClock();
  // console output revealed call by call
  const out = c.pick({ 0: 0, 1: 1, 3: 2, 5: 3 });
  const outLines = ['[1]', '[1, 2]', '[1, 2, 3]'].slice(0, out);
  const cursor = c.pick({ 0: 1, 1: 5, 2: 6, 5: 7 });
  const shared = c.at(6);
  return (
    <>
      <SceneTitle sub="CPython 3.12">The bug that looks impossible</SceneTitle>
      <CodeBlock x={60} y={140} w={560} code={CODE} title="surprise.py" cursor={c.at(1) && !shared ? cursor : undefined} highlight={c.pick({ 0: [1], 1: [5], 2: [6], 5: [7], 6: [1] })} focus={c.at(1)} />

      {/* Console */}
      <Box x={800} y={250} w={300} h={230} fill="surface" tone="faint" radius={14} tag="stdout" />
      {outLines.map((ln, i) => (
        <Label key={i} x={672} y={175 + i * 52} anchor="start" mono size="md" tone={i === 1 && c.during(3, 4) ? 'accent' : i === out - 1 ? 'ink' : 'muted'} from="left">
          {ln}
        </Label>
      ))}
      <Label x={800} y={395} size="sm" tone="faint" show={c.during(2, 2)}>
        expected: [2]?
      </Label>
      <Callout at={[800, 470]} target={[760, 228]} text="1 is still in there. The 'empty' default kept its contents between calls." show={c.during(3, 4)} width={330} />

      {/* One shared object */}
      <Box x={180} y={590} w={170} h={72} label="call 1" show={shared} labelSize="sm" />
      <Box x={400} y={590} w={170} h={72} label="call 2" show={shared} delay={0.1} labelSize="sm" />
      <Box x={620} y={590} w={170} h={72} label="call 3" show={shared} delay={0.2} labelSize="sm" />
      <Box x={860} y={590} w={210} h={90} label="[1, 2, 3]" sub="the default list" mono tone="accent" fill="soft" glow show={shared} delay={0.35} />
      <Arrow from={[180, 626]} to={[760, 630]} bend={-0.18} tone="accent" show={shared} delay={0.5} trim={[4, 10]} />
      <Arrow from={[400, 626]} to={[760, 620]} bend={-0.12} tone="accent" show={shared} delay={0.6} trim={[4, 10]} />
      <Arrow from={[705, 590]} to={[755, 590]} tone="accent" show={shared} delay={0.7} trim={[0, 4]} />
      <Label x={520} y={700} size="sm" tone="muted" show={c.at(7)}>
        One list object — created once, reused by every call that omits `bucket`.
      </Label>
      <Arrow from={[460, codeLineY(140, 1, 42, true) + 4]} to={[560, codeLineY(140, 1, 42, true) + 4]} show={c.at(7)} tone="accent" head="none" width="bold" draw />
    </>
  );
}

export default defineChapter({
  title: 'The bug that looks impossible',
  steps: [
    { caption: 'A tiny helper: append `item` to `bucket` and return it. If the caller passes no list, `bucket` defaults to an empty list `[]`. Looks harmless.' },
    { caption: 'First call: `append_to(1)`. No list passed, so the default is used. It prints `[1]` — exactly what you would expect.' },
    {
      caption: 'Second call: `append_to(2)`. Again no list is passed, so `bucket` should start empty…',
      duration: 4500,
    },
    {
      caption: 'It prints `[1, 2]`. The **1 from the first call is still there**. Nothing in our code kept it — or did it?',
      checkpoint: {
        prompt: 'The second call is `append_to(2)` with no list passed. What does it print?',
        options: ['`[2]` — a fresh empty list, then 2', '`[1, 2]` — the 1 from the first call is still there', '`TypeError` — you cannot append to a default'],
        answer: 1,
        explanation: 'The default list is not fresh on each call. The same list object is reused, and it already holds the 1.',
      },
    },
    { caption: 'This is the classic Python gotcha. No globals, no hidden state in sight — yet the function behaves like it has a memory.' },
    { caption: 'Third call, `append_to(3)`: `[1, 2, 3]`. The “empty” default is growing with every call that relies on it.' },
    { caption: 'Here is the real picture: every call that omits `bucket` gets **the very same list object**. Not a copy, not a new empty list — one object, shared.', duration: 7000 },
    {
      caption: 'So the real question is not “why is Python broken?” but **when is that default list created?** The answer is in the `def` line itself — next chapter.',
      notes: 'Passing a list explicitly (`append_to(9, [])`) never touches the shared default; only calls that omit the argument share it.',
    },
  ],
  Scene,
});
