'use client';
import { Callout, CodeBlock, Label, Memory, SceneTitle, defineChapter, useLessonClock, type MemFrame } from '@/lesson';

const CODE = `def append_to(item, bucket=[]):
    bucket.append(item)
    return bucket`;

function Scene() {
  const c = useLessonClock();
  // step → call number / phase
  const call = c.pick({ 0: 1, 4: 2 });
  const phase = c.pick({ 0: 'enter', 1: 'append', 2: 'return', 3: 'done', 4: 'enter', 5: 'append', 6: 'done', 7: 'done' });
  const contents = c.pick({ 0: '[]', 1: '[1]', 5: '[1, 2]' });
  const frames: MemFrame[] = [{ id: 'g', name: 'module globals', vars: [{ name: 'append_to', ref: 'fn' }, ...(c.at(3) ? [{ name: 'r1', ref: 'lst' }] : []), ...(c.at(6) ? [{ name: 'r2', ref: 'lst' }] : [])] }];
  if (phase !== 'done')
    frames.push({
      id: `call${call}`,
      name: `frame: append_to(${call})`,
      tone: 'accent',
      vars: [
        { name: 'item', value: String(call) },
        { name: 'bucket', ref: 'lst', tone: 'accent' },
      ],
    });
  const refcount = 2 + (c.at(3) ? 1 : 0) + (c.at(6) ? 1 : 0) + (phase !== 'done' ? 1 : 0) - (c.at(3) ? 0 : 0);
  return (
    <>
      <SceneTitle sub="frames come and go; the default stays">Inside each call</SceneTitle>
      <CodeBlock x={580} y={130} w={380} size="xs" lineH={34} code={CODE} highlight={phase === 'append' ? [2] : phase === 'return' ? [3] : phase === 'enter' ? [1] : []} lineNumbers={false} />
      <Memory
        top={290}
        frames={frames}
        objects={[
          { id: 'fn', x: 560, y: 340, type: 'function.__defaults__[0]', value: '•', w: 260, refs: [{ to: 'lst' }] },
          { id: 'lst', x: 820, y: 520, type: 'list', value: contents, w: 220, refcount: Math.max(1, refcount - 1), tone: phase === 'append' ? 'accent' : undefined },
        ]}
      />
      <Callout at={[760, 680]} target={[820, 565]} text="Same id() on every call — one object." show={c.at(7)} width={360} />
      <Label x={60} y={710} anchor="start" size="xs" tone="faint" show={c.at(2)}>
        badge = references to the list (sys.getrefcount would report one more for its own argument)
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Inside each call',
  steps: [
    { caption: 'Call `append_to(1)`. Python creates a **frame** — a scratchpad for this call — and binds the parameters. `item` gets 1. `bucket` was not passed, so it is bound to **the object stored in `__defaults__`**.' },
    { caption: '`bucket.append(item)` mutates that object in place. Not a copy: the list that lives on the function is now `[1]`.' },
    { caption: '`return bucket` hands the caller a reference to the same list. The badge counts references to it: the defaults slot, the frame’s `bucket`, and now the caller’s.' },
    { caption: 'The frame is discarded when the call ends. Its names disappear — but the list does not, because `__defaults__` still holds it (and so does `r1`, where we stored the result).' },
    {
      caption: 'Call `append_to(2)`. A **fresh frame**. `item` is 2. And `bucket`… is bound to the default again — the same object, already holding `[1]`.',
      checkpoint: {
        prompt: 'In the second call, which list does `bucket` refer to?',
        options: ['A new empty list created for this call', 'The same list stored in `__defaults__`, already containing 1', 'A copy of the default list'],
        answer: 1,
        explanation: 'Binding a default never copies or re-evaluates it. Every call that omits the argument receives a reference to the one stored object.',
      },
    },
    { caption: 'Append 2: the shared list becomes `[1, 2]`. Notice that `r1` — the result we got from the *first* call — now also shows `[1, 2]`. It is the same object.' },
    { caption: 'Return, frame gone. `r1` and `r2` are two names for one list: `r1 is r2` is `True`. This is the aliasing behind the surprise.' },
    { caption: 'Check it in a REPL: `id(append_to(1)) == id(append_to(2))` is `True`. Frames are per-call; **default values are per-function**.' },
  ],
  Scene,
});
