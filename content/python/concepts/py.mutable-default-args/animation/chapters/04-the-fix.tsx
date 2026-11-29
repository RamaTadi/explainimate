'use client';
import { Box, CodeBlock, Label, SceneTitle, Split, defineChapter, useLessonClock } from '@/lesson';

const FIX = `def append_to(item, bucket=None):
    if bucket is None:
        bucket = []
    bucket.append(item)
    return bucket`;
const TRAP = `def append_to(item, bucket=None):
    bucket = bucket or []   # trap
    bucket.append(item)
    return bucket

mine = []
append_to(1, mine)
print(mine)               # []  ?!`;

function Scene() {
  const c = useLessonClock();
  const trap = c.at(5);
  return (
    <>
      <SceneTitle sub="the None sentinel idiom">The fix — and the fix’s trap</SceneTitle>
      {!trap && (
        <>
          <CodeBlock x={60} y={140} w={600} code={FIX} highlight={c.pick({ 0: [1], 1: [2, 3], 2: [4], 3: [] })} focus={c.during(0, 2)} title="fixed.py" />
          <Split
            y={420}
            h={300}
            show={c.at(3)}
            leftTitle="DEFAULT  bucket=[]"
            rightTitle="SENTINEL  bucket=None"
            left={
              <>
                <Box x={225} y={150} w={240} h={80} label="[1, 2, 3]" sub="one list, all calls" mono tone="danger" fill="soft" />
                <Label x={225} y={250} size="sm" tone="muted">
                  shared state leaks
                </Label>
              </>
            }
            right={
              <>
                <Box x={120} y={150} w={120} h={70} label="[1]" mono tone="success" fill="soft" />
                <Box x={230} y={150} w={80} h={70} label="[2]" mono tone="success" fill="soft" delay={0.1} />
                <Box x={340} y={150} w={80} h={70} label="[3]" mono tone="success" fill="soft" delay={0.2} />
                <Label x={225} y={250} size="sm" tone="muted">
                  a new list per call
                </Label>
              </>
            }
          />
          <Label x={810} y={240} size="sm" tone="muted" show={c.at(4)} wrap={300}>
            Immutable defaults (None, 0, "", tuples, frozenset) are safe: they can’t be changed in place.
          </Label>
        </>
      )}
      {trap && (
        <>
          <CodeBlock x={60} y={140} w={640} code={TRAP} highlight={c.pick({ 5: [2], 6: [6, 7], 7: [8], 8: [2] })} highlightTone={c.at(7) ? 'danger' : 'accent'} focus title="almost-fixed.py" />
          <Label x={850} y={230} size="md" tone="danger" show={c.at(7)} wrap={240}>
            `[]` is falsy — so `or` replaced the caller’s list.
          </Label>
          <Label x={500} y={600} size="md" mono tone="success" show={c.at(8)}>
            if bucket is None: bucket = []
          </Label>
          <Label x={500} y={650} size="sm" tone="muted" show={c.at(8)}>
            test identity with None — not truthiness
          </Label>
        </>
      )}
    </>
  );
}

export default defineChapter({
  title: 'The fix — and the fix’s trap',
  steps: [
    { caption: 'The idiomatic fix: default to `None`, a sentinel that means “not provided”. `None` can never change, and there is only one `None` object, so sharing it is harmless.' },
    { caption: 'Inside the body — which runs on **every call** — test `if bucket is None` and build a new list. Now the `[]` expression is evaluated per call, not per `def`.' },
    { caption: 'Append and return as before. Each call that omits `bucket` gets its own fresh list: `[1]`, then `[2]`, then `[3]`.' },
    { caption: 'Side by side: the mutable default shares one object across calls; the sentinel creates one per call. Same signature from the caller’s point of view.' },
    { caption: 'Why do immutable defaults like `0`, `""`, `None` or a tuple never cause this? Because nothing can change them in place — `x += 1` on an int **rebinds** the local name to a new object.' },
    { caption: 'Now a trap that catches strong candidates. A shorter “fix”: `bucket = bucket or []`. It reads nicely…' },
    {
      caption: 'The caller passes their own empty list, `mine`, expecting the function to fill it.',
      duration: 5000,
    },
    {
      caption: '`print(mine)` shows `[]`. An empty list is **falsy**, so `bucket or []` threw away the caller’s list and appended to a brand-new one.',
      checkpoint: {
        prompt: 'With `bucket = bucket or []`, the caller passes `mine = []`. After `append_to(1, mine)`, what is `mine`?',
        options: ['`[1]`', '`[]` — unchanged', '`None`'],
        answer: 1,
        explanation: '`[]` is falsy, so `bucket or []` evaluates to a NEW list. The function mutates that one; the caller’s list is untouched.',
      },
    },
    { caption: 'So the precise idiom is `if bucket is None:` — an **identity** check against the sentinel, not a truthiness check. Say this in an interview and you will stand out.' },
  ],
  Scene,
});
