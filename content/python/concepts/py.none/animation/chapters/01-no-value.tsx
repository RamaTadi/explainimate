'use client';
import { Arrow, Box, CodeBlock, Label, SceneTitle, defineChapter, useLessonClock } from '@/lesson';

function Scene() {
  const c = useLessonClock();
  const compare = c.during(3, 5);
  const isStage = c.at(6);
  return (
    <>
      <SceneTitle sub="a real value that means “nothing here”">None</SceneTitle>

      <Box x={220} y={260} w={220} h={110} label="0" sub="a number: zero" mono tone={c.during(2, 2) ? 'info' : 'ink'} fill="surface" show={c.at(1) && !isStage} />
      <Box x={500} y={260} w={220} h={110} label='""' sub="text, no letters" mono tone={c.during(2, 2) ? 'info' : 'ink'} fill="surface" show={c.at(1) && !isStage} />
      <Box x={780} y={260} w={220} h={110} label="None" sub="no value at all" mono tone="accent" fill="soft" glow={c.during(2, 2)} show={c.at(1) && !isStage} />

      <Label x={500} y={400} size="sm" tone="muted" wrap={820} show={c.during(1, 2)}>
        all three look empty, but they mean different things
      </Label>

      <Box x={360} y={470} w={330} h={70} label="None == 0   →  False" mono labelSize="sm" tone="danger" fill="soft" show={compare} />
      <Box x={360} y={560} w={330} h={70} label='None == ""  →  False' mono labelSize="sm" tone="danger" fill="soft" show={c.during(4, 5)} />
      <Box x={720} y={515} w={300} h={70} label='0 == ""  →  False' mono labelSize="sm" tone="danger" fill="soft" show={c.during(5, 5)} />

      <CodeBlock x={50} y={170} w={520} code={`score = None\n\nif score is None:\n    print("not played yet")`} highlight={c.at(8) ? [3] : [1]} show={isStage} />
      <Box x={760} y={240} w={130} h={64} label="score" mono tone="accent" fill="soft" show={isStage} />
      <Box x={760} y={420} w={200} h={90} label="None" mono tone="accent" fill="soft" glow={c.during(7, 7)} show={isStage} />
      <Label x={760} y={495} size="xs" tone="faint" show={isStage}>
        the one None object
      </Label>
      <Arrow from={[760, 272]} to={[760, 375]} show={isStage} trim={[4, 4]} />
      <Box x={530} y={420} w={130} h={64} label="x" mono tone="muted" fill="soft" show={c.during(7, 7)} />
      <Arrow from={[595, 420]} to={[660, 420]} show={c.during(7, 7)} trim={[0, 4]} />
      <Label x={500} y={600} size="sm" tone="success" wrap={820} show={c.at(8)}>
        is asks “the very same object?”. There is only one None, so is None is the exact test.
      </Label>
      <Label x={500} y={690} size="md" tone="success" weight={620} wrap={860} show={c.at(9)}>
        None means “no value”. Not 0, not "". Test it with  is None.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'None means no value',
  steps: [
    { caption: 'Sometimes there is no value yet: no score because the player has not played, no result because nothing was found. Python has a value for exactly that: `None`.' },
    { caption: 'Three boxes that all look "empty": the number `0`, the empty string `""` (text with no characters), and `None`.' },
    { caption: '`0` is a number: you counted and got zero. `""` is text that happens to be empty. `None` is **no value at all**. Its type is `NoneType`, and it is the only value of that type.', duration: 7000 },
    {
      caption: '`None == 0` is **False**. They are different values of different types, so `==` simply says no.',
      checkpoint: {
        prompt: 'What does `None == 0` give?',
        options: ['True, both mean nothing', 'False, they are different values', 'An error'],
        answer: 1,
        explanation: '`None` and `0` are different values of different types. Comparing them with `==` is allowed and simply gives False.',
      },
    },
    { caption: '`None == ""` is False too. "No value" is not the same as "zero" or "empty text".' },
    { caption: 'Even `0 == ""` is False. Keep the three apart: if a score is `None` the player has not played; if it is `0` they played and scored nothing.' },
    { caption: 'A common pattern: start with `score = None` as a placeholder meaning "not known yet".' },
    { caption: 'There is exactly **one** `None` object in a running program. Every name set to `None`, here `score` and `x`, refers to that same object.' },
    { caption: 'So to check for it, use `is`: it asks "is this the very same object?". `score is None` is the clean, recommended test, and `is not None` is its opposite.', duration: 6500 },
    { caption: 'Remember: `None` means "no value", it is different from `0` and `""`, functions that return nothing give back `None`, and you test for it with `is None`.' },
  ],
  Scene,
});
