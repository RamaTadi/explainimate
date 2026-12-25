'use client';
import { Arrow, Box, CodeBlock, Label, SceneTitle, Travel, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones: stored entry ink · the entry being used now accent · the entry thrown out danger · value returned success
 */

const CODE = 'def get(self, key):\n    if key not in self.data:\n        return -1\n    self.data.move_to_end(key)\n    return self.data[key]\ndef put(self, key, value):\n    self.data[key] = value\n    self.data.move_to_end(key)\n    if len(self.data) > self.capacity:\n        self.data.popitem(last=False)';
const sx = (i: number) => 140 + i * 210;
const SY = 590;
const CX = 825;
const CY = 215;
/** Keys from oldest to newest after each step. */
const ORDER: Record<number, string[]> = {
  0: [],
  1: ['a'],
  2: ['a', 'b', 'c'],
  3: ['b', 'c', 'a'],
  4: ['b', 'c', 'a', 'd'],
  5: ['c', 'a', 'd'],
  7: ['a', 'd', 'c'],
};
const VALUE: Record<string, number> = { a: 1, b: 2, c: 3, d: 4 };
const CALL: Record<number, string> = { 0: '', 1: 'put("a", 1)', 2: 'put b, put c', 3: 'get("a")', 4: 'put("d", 4)', 6: 'get("b")', 7: 'put("c", 9)', 8: '' };
/** Entries that fly in during a step: key, slot, delay. */
const NEW: Record<number, [string, number, number][]> = { 1: [['a', 0, 0.4]], 2: [['b', 1, 0.4], ['c', 2, 1.4]], 4: [['d', 3, 0.4]] };

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const order = c.pick(ORDER);
  const call = c.pick(CALL);
  const incoming = NEW[s] ?? [];
  const active = c.pick<string>({ 0: '', 1: 'a', 2: '', 3: 'a', 4: 'd', 5: '', 7: 'c', 8: '' });
  const drawn = [...order].sort((p, q) => Number(p === active) - Number(q === active) || p.localeCompare(q));
  const over = s === 4;

  return (
    <>
      <SceneTitle sub="capacity 3: when it overflows, drop the key used longest ago">LRU cache</SceneTitle>
      <CodeBlock x={40} y={125} w={620} lineH={30} code={CODE} focus highlight={c.pick<number[]>({ 0: [], 1: [6, 7, 8], 3: [1, 4, 5], 4: [6, 7, 8], 5: [9, 10], 6: [1, 2, 3], 7: [6, 7, 8], 8: [] })} />

      {call && <Box key={call} x={CX} y={CY} w={250} h={64} label={call} labelSize="sm" mono tone="accent" fill="soft" tag="call" />}
      <Label x={CX} y={300} size="sm" mono weight={650} tone="success" show={s === 3} delay={1}>returns 1</Label>
      <Label x={CX} y={300} size="sm" mono weight={650} tone="danger" show={s === 6} delay={0.6}>returns -1</Label>
      <Label x={CX} y={300} size="sm" tone="danger" show={s === 4} delay={1.5}>4 keys: over the limit</Label>
      <Label x={CX} y={300} size="sm" tone="danger" show={s === 5} delay={0.8}>b was used longest ago</Label>
      <Label x={CX} y={320} size="sm" tone="muted" wrap={300} show={s === 7} delay={1}>new value, and c is the newest again</Label>
      <Label x={CX} y={250} size="sm" tone="success" wrap={300} show={s >= 8}>find, move and remove: each one is O(1)</Label>

      <Label x={50} y={498} anchor="start" size="sm" mono tone="muted">self.data</Label>
      {[0, 1, 2].map((k) => <Box key={`slot${k}`} x={sx(k)} y={SY} w={180} h={88} dashed tone="faint" fill="none" />)}
      <Box x={sx(3)} y={SY} w={180} h={88} dashed tone="danger" fill="none" show={over} />
      <Arrow from={[60, 680]} to={[640, 680]} tone="faint" />
      <Label x={60} y={712} anchor="start" size="sm" tone="muted">oldest use</Label>
      <Label x={640} y={712} anchor="end" size="sm" tone="muted">newest use</Label>

      {drawn.map((k) => {
        const fresh = incoming.find(([n]) => n === k);
        const tone: Tone = k === active ? 'accent' : 'ink';
        const v = k === 'c' && s >= 7 ? 9 : VALUE[k];
        return <Box key={k} x={sx(order.indexOf(k))} y={SY} w={160} h={68} label={`${k}: ${v}`} mono tone={tone} fill={tone === 'accent' ? 'soft' : 'surface'} delay={fresh ? fresh[2] + 0.9 : s === 5 ? 0.9 : s === 3 || s === 7 ? 0.5 : 0} />;
      })}
      {incoming.map(([k, slot, d]) => (
        <Travel key={`in${s}${k}`} path={[[CX, CY + 32], [sx(slot), SY]]} label={`${k}: ${VALUE[k]}`} tone="accent" delay={d} duration={0.9} absorb />
      ))}
      {s === 5 && <Travel key="out" path={[[sx(0), SY], [-90, SY]]} label="b: 2" tone="danger" size="md" w={160} h={68} delay={0.2} duration={1} absorb />}
    </>
  );
}

export default defineChapter({
  title: 'Build an LRU cache with get and put',
  steps: [
    { caption: 'A **cache** is a small, fast store. This one holds 3 keys. When a fourth arrives, throw out the **least recently used** (LRU) key: the one whose last use is longest ago.' },
    { caption: 'Keep the keys in an `OrderedDict`, a dictionary that also keeps its keys in a line. The left end is the oldest use, the right end the newest. `put("a", 1)` stores the first entry.' },
    { caption: 'Then b and c arrive. Each new key joins at the **newest** end. The cache is full.', duration: 6000 },
    { caption: '`get("a")` returns 1. Reading counts as a use, so `move_to_end` sends a to the newest end. Now **b** is the oldest.' },
    { caption: '`put("d", 4)` adds d at the newest end. That makes 4 keys, one more than the capacity of 3.', duration: 6000 },
    {
      caption: '`popitem(last=False)` removes the entry at the **oldest** end. That is b. No searching is needed, because the line is always in order of use.',
      checkpoint: {
        prompt: 'a, b and c were added in that order, then get("a") ran, then d was added. Which key is thrown out?',
        options: ['a, it was added first', 'b', 'c'],
        answer: 1,
        explanation: 'get("a") made a recent again. That left b as the key whose last use is longest ago.',
      },
    },
    { caption: '`get("b")` finds nothing, so it returns **-1**.', duration: 4500 },
    { caption: '`put("c", 9)` updates a key that is already there. A new value alone would leave c in the oldest place, so `put` must call `move_to_end` too. Forgetting this is the common bug.' },
    { caption: 'In the interview: an ordered dictionary, oldest key first. Every get and put moves its key to the end, and overflow removes the front. Each operation is **O(1)**, the same time however many keys there are.' },
  ],
  Scene,
});
