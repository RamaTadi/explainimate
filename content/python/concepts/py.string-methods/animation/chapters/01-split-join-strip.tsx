'use client';
import { Arrow, Box, Cells, Label, SceneTitle, defineChapter, useLessonClock } from '@/lesson';

const WORDS = ['red', 'green', 'blue'];

function Scene() {
  const c = useLessonClock();
  const before = c.pick({ 0: '', 1: '"··hello··"', 2: '"red green blue"', 3: "['red', 'green', 'blue']", 5: '"hello"' });
  const call = c.pick({ 0: '', 1: '.strip()', 2: '.split()', 3: '", ".join(words)', 4: '"-".join(words)', 5: '.replace("l", "L")' });
  const after = c.pick({ 0: '', 1: '"hello"', 2: '', 3: '"red, green, blue"', 4: '"red-green-blue"', 5: '"heLLo"' });
  const methods = !c.at(6);
  return (
    <>
      <SceneTitle sub="each method returns a NEW string">split, join, strip, replace</SceneTitle>

      <Label x={60} y={200} size="xs" tone="faint" anchor="start" show={methods && c.at(1)}>
        BEFORE
      </Label>
      <Box key={`b${before}`} x={500} y={250} w={640} h={76} label={before} mono tone="muted" fill="surface" show={methods && c.at(1)} />
      <Box key={`c${call}`} x={500} y={370} w={420} h={70} label={call} mono tone="accent" fill="soft" glow show={methods && c.at(1)} />
      <Arrow from={[500, 290]} to={[500, 335]} show={methods && c.at(1)} trim={0} />
      <Arrow from={[500, 405]} to={[500, 455]} show={methods && c.at(1)} trim={0} />
      <Label x={60} y={460} size="xs" tone="faint" anchor="start" show={methods && c.at(1)}>
        AFTER
      </Label>
      <Box key={`a${after}`} x={500} y={510} w={640} h={76} label={after} mono tone="success" fill="soft" show={methods && c.at(1) && after !== ''} />
      <Cells values={WORDS} keys={WORDS} x={500 - (3 * 120 + 2 * 12) / 2} y={520} cell={120} gap={12} indices={false} show={methods && c.during(2, 2)} />
      <Label x={500} y={600} size="sm" tone="muted" wrap={860} show={c.during(1, 1)}>
        · marks a space: whitespace is removed from both ends only
      </Label>
      <Label x={500} y={625} size="sm" tone="muted" wrap={860} show={c.during(2, 2)}>
        a list of pieces, cut at the whitespace; split(",") would cut at commas
      </Label>
      <Label x={500} y={600} size="sm" tone="info" wrap={860} show={c.during(3, 4)}>
        join is called on the SEPARATOR, and the list goes in the brackets
      </Label>

      <Box x={250} y={260} w={200} h={64} label="name" mono tone="accent" fill="soft" show={!methods} />
      <Box x={650} y={260} w={260} h={76} label={'"··asha·"'} mono tone="ink" fill="surface" show={!methods} />
      <Label x={650} y={318} size="xs" tone="faint" show={!methods && !c.at(7)}>
        · marks a space
      </Label>
      <Arrow from={[350, 260]} to={[520, 260]} show={!methods && !c.at(8)} trim={[0, 4]} />
      <Box x={650} y={400} w={260} h={76} label={'"asha"'} mono tone="success" fill="soft" dashed={!c.at(8)} show={c.at(7)} />
      <Label x={650} y={470} size="xs" tone="faint" show={c.during(7, 7)}>
        new string, thrown away
      </Label>
      <Arrow from={[350, 270]} to={[520, 400]} tone="success" show={c.at(8)} trim={[0, 4]} />
      <Label x={500} y={560} size="md" mono tone="danger" show={c.during(7, 7)}>
        name.strip()
      </Label>
      <Label x={500} y={560} size="md" mono tone="success" show={c.at(8)}>
        name = name.strip()
      </Label>
      <Label x={500} y={690} size="md" tone="success" weight={620} wrap={860} show={c.at(9)}>
        String methods never change the original. Assign the result to keep it.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Four everyday string methods',
  steps: [
    { caption: 'A **method** is a function that belongs to a value. You call it with a dot: `text.strip()`. Four string methods do most everyday work.' },
    { caption: '`strip()` removes **whitespace** (spaces, tabs, newlines) from both ends. `"  hello  "` becomes `"hello"`.' },
    { caption: '`split()` breaks a string into a **list** of pieces (a list is an ordered group of values in square brackets). With no argument it cuts at whitespace.' },
    { caption: '`join()` goes the other way: it glues a list back into one string. You call it on the **separator**: `", ".join(words)` gives `"red, green, blue"`.', duration: 6500 },
    { caption: 'Change the separator, change the glue: `"-".join(words)` gives `"red-green-blue"`.' },
    { caption: '`replace(old, new)` swaps **every** occurrence: `"hello".replace("l", "L")` gives `"heLLo"`.' },
    { caption: 'Now a classic bug. `name` refers to `"  asha "`, with stray spaces.' },
    { caption: 'We call `name.strip()` on its own line. Strings are **immutable** (they never change), so strip builds a **new** string, and nobody keeps it.' },
    {
      caption: 'To keep the result, assign it: `name = name.strip()`. Now the name points at the new, clean string.',
      checkpoint: {
        prompt: 'After `name = "  asha "` and then just `name.strip()` on its own line, what is `name`?',
        options: ['"asha"', '"  asha " (unchanged)', 'None'],
        answer: 1,
        explanation: 'strip() returns a new string and never changes the original. Without assigning the result, it is thrown away and name still has its spaces.',
      },
    },
    { caption: 'Remember: `strip`, `split`, `join` and `replace` all return **new** values. `split` turns text into a list; `sep.join(list)` turns a list back into text.' },
  ],
  Scene,
});
