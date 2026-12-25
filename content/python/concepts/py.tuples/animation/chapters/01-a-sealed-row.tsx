'use client';
import { Box, Cells, Label, SceneTitle, Table, defineChapter, useLessonClock } from '@/lesson';

function Scene() {
  const c = useLessonClock();
  const row = c.during(0, 3);
  const comma = c.during(4, 6);
  return (
    <>
      <SceneTitle sub="like a list, but sealed: it can never change">Tuples</SceneTitle>

      <Label x={500} y={180} size="lg" mono show={row}>
        point = (3, 4)
      </Label>
      <Box x={500} y={330} w={300} h={150} dashed tone={c.during(2, 3) ? 'danger' : 'info'} fill="none" glow={c.during(2, 2)} show={row} />
      <Cells values={[3, 4]} x={420} y={330} cell={100} gap={20} highlight={c.during(1, 1) ? { 0: 'accent' } : c.during(2, 2) ? { 0: 'danger' } : {}} show={row} />
      <Label x={500} y={445} size="xs" tone="info" show={c.during(0, 0)}>
        sealed
      </Label>
      <Label x={500} y={480} size="md" mono tone="success" show={c.during(1, 1)}>
        {'point[0] → 3     len(point) → 2'}
      </Label>
      <Label x={500} y={530} size="sm" tone="muted" show={c.during(1, 1)}>
        reading is fine: index, slice, loop, in
      </Label>
      <Label x={500} y={480} size="md" mono tone="danger" show={c.during(2, 2)}>
        {'point[0] = 9  →  TypeError'}
      </Label>
      <Label x={500} y={480} size="md" mono tone="danger" show={c.during(3, 3)}>
        {'point.append(5)  →  error: no append'}
      </Label>
      <Label x={500} y={540} size="sm" tone="muted" wrap={820} show={c.during(3, 3)}>
        to "change" a tuple, build a new one
      </Label>

      <Label x={280} y={220} size="lg" mono show={comma}>
        (5)
      </Label>
      <Label x={720} y={220} size="lg" mono show={comma}>
        (5,)
      </Label>
      <Box x={280} y={350} w={180} h={90} mono label={c.at(5) ? 'int 5' : '?'} tone={c.at(5) ? 'danger' : 'accent'} fill="soft" show={comma} />
      <Box x={720} y={350} w={180} h={90} mono label={c.at(5) ? 'tuple' : '?'} tone={c.at(5) ? 'success' : 'accent'} fill="soft" glow={c.during(5, 5)} show={comma} />
      <Label x={500} y={480} size="md" weight={620} tone="accent" show={c.during(5, 6)}>
        the comma makes the tuple, not the brackets
      </Label>
      <Label x={500} y={550} size="sm" mono tone="muted" show={c.during(6, 6)}>
        {'c = 1, 2   →  (1, 2), a tuple     () → empty tuple'}
      </Label>

      <Table
        columns={['', 'list', 'tuple']}
        rows={[
          ['change items?', 'yes', 'no'],
          ['used for', 'a growing collection', 'a fixed record'],
          ['example', 'jobs in a queue', '(x, y), (y, m, d)'],
          ['dict key?', 'never', 'yes, if items are'],
        ]}
        x={60}
        y={190}
        colW={[230, 350, 300]}
        rowH={66}
        show={c.at(7)}
      />
      <Label x={500} y={600} size="sm" mono tone="success" show={c.at(8)}>
        {'locations = {(0, 0): "origin"}'}
      </Label>
      <Label x={500} y={650} size="sm" tone="muted" wrap={860} show={c.at(8)}>
        a tuple can promise it never changes, so it can be a key
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'A sealed row',
  steps: [
    { caption: 'A **tuple** is an ordered row of items like a list, written with round brackets: `point = (3, 4)`. The difference: it is **sealed**, or **immutable**. Once made, it never changes.' },
    { caption: 'Reading works exactly like a list: `point[0]` is 3, `len(point)` is 2, and you can slice it, loop over it and test `in`.' },
    { caption: 'Writing does not. `point[0] = 9` bounces off with a `TypeError`: "tuple object does not support item assignment".' },
    { caption: 'There is no `append`, `remove` or `insert` either. To "change" a tuple you build a new one.' },
    {
      caption: 'Now the classic trap. Here are `(5)` and `(5,)`.',
      checkpoint: {
        prompt: 'What type is (5)?',
        options: ['tuple', 'int', 'list'],
        answer: 1,
        explanation: 'Round brackets also group maths, like (2 + 3) * 4, so (5) is just the number 5. Only the trailing comma in (5,) makes a one-item tuple.',
      },
    },
    { caption: '`(5)` is just the **int** 5: round brackets also group maths, like `(2 + 3) * 4`. `(5,)` is a one-item tuple. The **comma** makes the tuple, not the brackets.', duration: 7500 },
    { caption: 'So `c = 1, 2` is a tuple even with no brackets at all. The empty tuple `()` is the one case that is just brackets.' },
    { caption: 'List or tuple? Use a **list** for a collection that grows and shrinks. Use a **tuple** for a fixed record where each position means something, like a point or a date. A tuple is also a promise: no function can change your data through it.', duration: 9000 },
    { caption: 'Because a tuple of numbers or strings can never change, it can be a **dictionary key**: `{(0, 0): "origin"}`. A list never can. The hashability lesson explains why.' },
  ],
  Scene,
});
