'use client';
import { Box, Cells, Label, SceneTitle, Table, defineChapter, useLessonClock } from '@/lesson';
import type { Tone } from '@/lesson';

const ITEMS: { v: number; x: number; y: number; side: 'a' | 'both' | 'b' }[] = [
  { v: 1, x: 330, y: 380, side: 'a' },
  { v: 2, x: 330, y: 470, side: 'a' },
  { v: 3, x: 500, y: 380, side: 'both' },
  { v: 4, x: 500, y: 470, side: 'both' },
  { v: 5, x: 670, y: 425, side: 'b' },
];

type Op = { code: string; result: string; picks: (side: 'a' | 'both' | 'b') => boolean; name: string };
const OPS: Record<number, Op | null> = {
  0: null,
  5: { code: 'a & b', result: '{3, 4}', picks: (s) => s === 'both', name: 'intersection: in both' },
  6: { code: 'a | b', result: '{1, 2, 3, 4, 5}', picks: () => true, name: 'union: in either' },
  7: { code: 'a - b', result: '{1, 2}', picks: (s) => s === 'a', name: 'difference: in a, not in b' },
  8: { code: 'a ^ b', result: '{1, 2, 5}', picks: (s) => s !== 'both', name: 'in exactly one' },
  9: null,
};

function Scene() {
  const c = useLessonClock();
  const dedupe = c.during(0, 2);
  const circles = c.during(3, 8);
  const op = c.pick(OPS);
  const dupHl: Record<number, Tone> = c.during(1, 1) ? { 2: 'danger', 4: 'danger' } : {};
  return (
    <>
      <SceneTitle sub="unique items, fast lookup, overlap maths">Sets</SceneTitle>

      {/* dedupe */}
      <Cells values={[3, 1, 3, 2, 1]} x={140} y={260} cell={84} gap={10} highlight={dupHl} dim={c.at(2) ? [2, 4] : []} label="nums (a list)" show={dedupe} />
      <Label x={790} y={262} size="md" mono tone="muted" show={dedupe && c.at(1)}>
        set(nums)
      </Label>
      <Box x={500} y={460} w={440} h={140} radius={70} tone="info" fill="soft" tag="s (a set)" show={dedupe && c.at(1)} />
      <Cells values={[1, 2, 3]} keys={['s1', 's2', 's3']} x={383} y={460} cell={72} gap={10} indices={false} highlight={c.during(2, 2) ? { 1: 'accent' } : {}} show={dedupe && c.at(1)} />
      <Label x={500} y={600} size="sm" weight={620} tone="danger" show={c.during(1, 1)}>
        the second 3 and the second 1 find a spot already taken: dropped
      </Label>
      <Label x={500} y={600} size="md" mono weight={620} tone="accent" show={c.during(2, 2)}>
        {'2 in s  →  True   (jump straight to its spot)'}
      </Label>

      {/* circles */}
      <Label x={500} y={190} size="md" mono show={circles}>
        {'a = {1, 2, 3, 4}     b = {3, 4, 5}'}
      </Label>
      <Box x={420} y={425} w={300} h={300} radius={150} tone="info" fill="soft" show={circles} />
      <Box x={580} y={425} w={300} h={300} radius={150} tone="warning" fill="soft" show={circles} />
      <Label x={300} y={265} size="md" mono weight={620} tone="info" show={circles}>
        a
      </Label>
      <Label x={700} y={265} size="md" mono weight={620} tone="warning" show={circles}>
        b
      </Label>
      {ITEMS.map((it) => {
        const on = op ? op.picks(it.side) : true;
        return (
          <Label key={it.v} x={it.x} y={it.y} size="lg" mono weight={680} tone={op ? (on ? 'accent' : 'faint') : 'ink'} show={circles}>
            {String(it.v)}
          </Label>
        );
      })}
      <Label x={500} y={630} size="md" mono weight={620} tone="accent" show={circles && !!op}>
        {op ? `${op.code}  →  ${op.result}` : ''}
      </Label>
      <Label x={500} y={680} size="sm" tone="muted" show={circles && !!op}>
        {op?.name ?? ''}
      </Label>

      {/* wrap up */}
      <Table
        columns={['you need', 'use']}
        rows={[
          ['order or duplicates matter', 'list'],
          ['only "is it here?"', 'set'],
          ['an empty set', 'set()   ({} is a dict)'],
          ['dedupe, keep order', 'list(dict.fromkeys(xs))'],
        ]}
        x={110}
        y={200}
        colW={[380, 400]}
        rowH={68}
        show={c.at(9)}
      />
    </>
  );
}

export default defineChapter({
  title: 'Unique items and overlapping circles',
  steps: [
    { caption: 'A **set** is a collection where each item appears at most once and there is no order. Start with a list that has repeats: `nums = [3, 1, 3, 2, 1]`.' },
    { caption: '`set(nums)` files each item by its **hash**, a number Python computes from the value, just like dict keys. The second 3 and the second 1 find their spot already taken, so they are dropped.', duration: 8000 },
    { caption: 'Because every item has a known spot, `2 in s` jumps straight there. A list would scan item by item. That is why sets are the tool for "is this here?" checks.' },
    { caption: 'Two sets can be compared like overlapping circles. `a = {1, 2, 3, 4}` and `b = {3, 4, 5}`: 3 and 4 sit in the overlap.' },
    {
      caption: 'The `&` operator keeps the items found in **both** sets.',
      checkpoint: {
        prompt: 'What is a & b?',
        options: ['{1, 2, 3, 4, 5}', '{3, 4}', '{1, 2}', '{5}'],
        answer: 1,
        explanation: 'Only 3 and 4 are in both a and b, so the intersection is {3, 4}.',
      },
    },
    { caption: '`a & b` is `{3, 4}`: the **intersection**, the overlap of the circles. Useful for "which users are in both groups?"' },
    { caption: '`a | b` is the **union**: everything in either circle, each item once.' },
    { caption: '`a - b` is the **difference**: in `a` but not in `b`. Order matters here: `b - a` would be `{5}`.' },
    { caption: '`a ^ b` keeps items in exactly one circle and drops the overlap: `{1, 2, 5}`.' },
    { caption: 'Choose a list when order or duplicates matter, a set when you only ask "is it here?". `{}` is an empty dict, so write `set()`. To dedupe and keep order, use `list(dict.fromkeys(xs))`.', duration: 8500 },
  ],
  Scene,
});
