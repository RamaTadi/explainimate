'use client';
import { Box, Brace, Cells, Label, SceneTitle, Table, defineChapter, useLessonClock, type Tone } from '@/lesson';

const SWEETS = [1, 2, 3, 4, 5, 6, 7].map(String);

function Scene() {
  const c = useLessonClock();
  const division = !c.at(6);
  // pairs alternate tones so the 3 whole shares are visible; the 7th is the remainder
  const sweetTone: Record<number, Tone> = {};
  if (c.at(3)) for (let i = 0; i < 6; i++) sweetTone[i] = i % 2 ? 'info' : 'accent';
  if (c.at(4)) sweetTone[6] = 'warning';
  const expr = c.pick({ 0: '', 1: '7 / 2', 3: '7 // 2', 4: '7 % 2' });
  const result = c.pick({ 0: '', 1: '3.5', 3: '3', 4: '1' });
  const note = c.pick({ 0: '', 1: 'true division: exact answer, always a float', 3: 'floor division: whole shares only', 4: 'modulo: the remainder' });

  const tableHl = c.pick<Record<number, 'accent' | 'success'>>({ 0: {}, 8: { 0: 'accent' }, 9: { 0: 'success', 1: 'success', 2: 'success' } });
  return (
    <>
      <SceneTitle sub="symbols that combine values into a new value">Operators</SceneTitle>

      <Cells values={SWEETS} x={230} y={240} keys={SWEETS} highlight={sweetTone} indices={false} show={division && c.at(1)} />
      <Label x={500} y={170} size="sm" tone="muted" show={division && c.at(1)}>
        7 sweets shared between 2 friends
      </Label>
      <Brace x1={230} x2={692} y={300} label="3 each" tone="accent" show={division && c.at(3)} />
      <Box x={500} y={450} w={420} h={100} label={`${expr}  →  ${result}`} mono labelSize="lg" tone="accent" fill="soft" glow={c.at(1)} show={division && c.at(1)} />
      <Label x={500} y={545} size="sm" tone="muted" wrap={760} show={division && c.at(1)}>
        {note}
      </Label>
      <Label x={500} y={620} size="sm" tone="muted" wrap={820} show={division && c.during(5, 5)}>
        n % 2 == 0 means "n is even"  ·  -7 // 2 is -4 (rounds down)
      </Label>

      <Box x={260} y={230} w={340} h={80} label="5 > 3   →  True" mono tone="success" fill="soft" show={!division && c.during(6, 7)} />
      <Box x={260} y={340} w={340} h={80} label="5 == 5  →  True" mono tone="success" fill="soft" show={!division && c.during(6, 7)} />
      <Box x={260} y={450} w={340} h={80} label="5 != 5  →  False" mono tone="danger" fill="soft" show={!division && c.during(6, 7)} />
      <Label x={720} y={340} size="sm" tone="muted" wrap={380} show={!division && c.during(6, 6)}>
        comparisons always answer True or False
      </Label>
      <Label x={720} y={340} size="sm" tone="warning" wrap={380} show={!division && c.during(7, 7)}>
        == compares; a single = assigns a name
      </Label>

      <Table
        x={130}
        y={190}
        colW={[150, 150, 170, 170]}
        rowH={70}
        columns={['a', 'b', 'a and b', 'a or b']}
        rows={[
          ['True', 'True', 'True', 'True'],
          ['True', 'False', 'False', 'True'],
          ['False', 'True', 'False', 'True'],
          ['False', 'False', 'False', 'False'],
        ]}
        highlightRows={tableHl}
        highlightCols={c.during(8, 8) ? { 2: 'accent' } : c.during(9, 9) ? { 3: 'success' } : {}}
        show={c.at(8)}
      />
      <Label x={500} y={600} size="sm" tone="muted" wrap={820} show={c.at(10)}>
        not flips: not True → False. Use and / or / not in conditions; & and | work on the bits of integers.
      </Label>
      <Label x={500} y={680} size="md" tone="success" weight={620} wrap={860} show={c.at(11)}>
        /  exact  ·  //  whole part  ·  %  remainder  ·  and, or, not combine
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Maths, comparisons and logic',
  steps: [
    { caption: 'An **operator** is a symbol that combines values into a new value, like `+` in `2 + 3`. Adding, subtracting and multiplying work as in school. Dividing has three flavours.' },
    { caption: 'Share 7 sweets between 2 friends. `7 / 2` is **true division**: the exact answer, `3.5`. It always gives a **float** (a number with a decimal point); even `6 / 2` is `3.0`.', duration: 7000 },
    { caption: 'But you cannot cut a sweet in half. How many whole sweets does each friend get?' },
    { caption: '`7 // 2` is **floor division**: only whole shares, so `3`. Hand out the sweets in pairs: three full rounds.',
      checkpoint: {
        prompt: 'What is `7 // 2`?',
        options: ['3.5', '3', '4'],
        answer: 1,
        explanation: '`//` is floor division: it keeps only the whole part of the answer, rounding down. Each friend gets 3 whole sweets.',
      },
    },
    { caption: 'One sweet is left over. `7 % 2` is **modulo**: the **remainder** after floor division, `1`.' },
    { caption: 'Two everyday uses: `n % 2 == 0` tests whether `n` is even. And `//` rounds **down**, so `-7 // 2` is `-4`, not `-3`.' },
    { caption: 'Next family: **comparison operators**. `>`, `<`, `>=`, `<=`, `==` (equal?) and `!=` (not equal?) each answer with a **bool**: True or False.' },
    { caption: 'Careful: `==` compares two values. A single `=` assigns a name. Mixing them up is a classic beginner bug.' },
    { caption: 'Last family: **logical operators** combine True/False answers. `a and b` is True only in the top row, when **both** are True.' },
    { caption: '`a or b` is True when **at least one** side is True: three of the four rows.' },
    { caption: '`not` flips a single answer. Write `and`, `or`, `not` in conditions. `&` and `|` look similar but work on the individual bits of integers, which is a different job.', duration: 7000 },
    { caption: 'Summary: `/` gives the exact answer, `//` the whole part, `%` the remainder; comparisons give True or False; `and`, `or`, `not` combine them.' },
  ],
  Scene,
});
