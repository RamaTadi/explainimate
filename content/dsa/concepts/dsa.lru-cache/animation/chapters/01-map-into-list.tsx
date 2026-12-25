'use client';
import { Arrow, Box, Label, SceneTitle, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   list nodes ink · head/tail sentinels faint · hash map entries and their pointers info
 *   the key being used right now accent · the evicted key danger · recency labels muted
 */

const LY = 290; // list row
const HEAD_X = 150;
const slotX = (i: number) => 300 + i * 150;
const NW = 100;
const NH = 70;

const MY = 560; // map row
const MAP_KEYS = ['a', 'b', 'c', 'd'];
const mapX = (k: string) => 250 + MAP_KEYS.indexOf(k) * 170;

// list order (front first) and map contents per step
const ORDER: Record<number, string[]> = { 0: [], 1: ['c', 'b', 'a'], 3: ['a', 'c', 'b'], 4: ['d', 'a', 'c'] };
const IN_MAP: Record<number, string[]> = { 0: [], 1: ['a', 'b', 'c'], 4: ['a', 'c', 'd'] };
const OP: Record<number, string> = { 0: 'capacity = 3', 1: 'put a, put b, put c', 2: '', 3: 'get(a) → 1', 4: 'put(d): full, evict b', 5: '', 6: '' };

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const order = c.pick(ORDER);
  const inMap = c.pick(IN_MAP);
  const card = s >= 6;
  const touched = s === 3 ? 'a' : s === 4 ? 'd' : s === 5 ? 'a' : '';
  const chain = ['HEAD', ...order, 'TAIL'];
  const TAIL_X = slotX(Math.max(order.length, 1));
  const xOf = (id: string) => (id === 'HEAD' ? HEAD_X : id === 'TAIL' ? TAIL_X : slotX(order.indexOf(id)));

  return (
    <>
      <SceneTitle sub="the map finds a node, the list remembers the order of use">LRU cache: map + doubly linked list</SceneTitle>

      {!card && (
        <>
          {/* recency labels */}
          <Label x={slotX(0)} y={LY - 80} size="sm" tone="muted" show={s >= 2 && s <= 4}>most recent</Label>
          <Label x={slotX(2)} y={LY - 80} size="sm" tone="muted" show={s >= 2 && s <= 4}>least recent</Label>

          {/* links between neighbours (both directions) */}
          {chain.slice(1).map((id, i) => {
            const prev = chain[i]!;
            const hot = s === 5 && (id === 'a' || prev === 'a');
            return <Arrow key={`l-${prev}-${id}`} from={[xOf(prev) + NW / 2 + 4, LY]} to={[xOf(id) - NW / 2 - 4, LY]} head="both" tone={hot ? 'accent' : 'muted'} width={hot ? 'bold' : 'base'} draw={false} />;
          })}

          {/* sentinels */}
          <Box x={HEAD_X} y={LY} w={NW} h={NH} label="head" labelSize="sm" mono tone="faint" fill="none" dashed />
          <Box x={TAIL_X} y={LY} w={NW} h={NH} label="tail" labelSize="sm" mono tone="faint" fill="none" dashed />

          {/* real nodes */}
          {order.map((k) => {
            const t: Tone = k === touched ? 'accent' : 'ink';
            return <Box key={`n-${k}`} x={xOf(k)} y={LY} w={NW} h={NH} label={k} mono tone={t} fill={t === 'accent' ? 'soft' : 'surface'} from="down" glow={s === 3 && k === 'a'} />;
          })}
          <Label x={xOf('a')} y={LY - 70} size="xs" tone="accent" show={s === 5}>prev ← a → next</Label>

          {/* evicted node */}
          <Box key="evict" x={860} y={LY + 110} w={170} h={60} label="b evicted" labelSize="sm" mono tone="danger" fill="soft" show={s === 4} from="up" delay={0.2} />

          {/* hash map */}
          <Label x={130} y={MY + 72} anchor="start" size="sm" tone="info" show={s >= 1}>hash map: key → node</Label>
          <Box x={510} y={MY} w={760} h={100} tone="info" fill="none" dashed radius={14} show={s >= 1} />
          {inMap.map((k) => (
            <Box key={`m-${k}`} x={mapX(k)} y={MY} w={110} h={60} label={k} mono labelSize="sm" tone={k === touched ? 'accent' : 'info'} fill="soft" from="up" />
          ))}
          {inMap.map((k) =>
            order.includes(k) ? (
              <Arrow key={`p-${k}`} from={[mapX(k), MY - 32]} to={[xOf(k), LY + NH / 2 + 6]} tone={k === touched ? 'accent' : 'info'} width={k === touched ? 'bold' : 'hair'} dashed={k !== touched} draw={false} delay={0.3} />
            ) : null,
          )}

          <Label x={500} y={705} size="sm" mono tone={s === 4 ? 'danger' : 'ink'} show={!!OP[s]} delay={0.2}>{OP[s] ?? ''}</Label>
          <Label x={500} y={705} size="sm" tone="ink" wrap={820} show={s === 2}>map: find any key in O(1) · list: order of use, front to back</Label>
          <Label x={500} y={705} size="sm" tone="accent" wrap={820} show={s === 5}>unlinking a needs its previous node: prev gives it in O(1)</Label>
        </>
      )}

      {card && (
        <>
          <Box x={500} y={300} w={760} h={110} tone="info" fill="soft" label="key → node map: O(1) lookup" labelSize="md" />
          <Box x={500} y={450} w={760} h={110} tone="ink" fill="surface" label="doubly linked list: O(1) move-to-front and evict" labelSize="md" delay={0.3} />
          <Label x={500} y={580} size="sm" tone="danger" delay={0.6}>evict the node before tail, and delete its key from the map</Label>
        </>
      )}
    </>
  );
}

export default defineChapter({
  title: 'A map pointing into a list',
  steps: [
    { caption: 'An **LRU cache** (least recently used cache) holds at most 3 keys here. When it is full, it throws out the key used longest ago. We want `get` and `put` in O(1). Start with an empty doubly linked list between two dummy nodes, `head` and `tail`.', duration: 11000 },
    { caption: '`put a`, `put b`, `put c`: each new key becomes a node at the **front**, right after `head`. The hash map stores each key with a pointer to its node.', duration: 9000 },
    { caption: 'Two jobs. The **hash map** finds any key\'s node in one step. The **list** keeps the order of use: the front is the most recently used key, the back (just before `tail`) the least recently used.', duration: 10000 },
    { caption: '`get(a)`: the map jumps straight to a\'s node. We unlink it from the back and re-insert it at the front, because reading a key counts as using it. No scanning anywhere.', duration: 10000 },
    {
      caption: '`put(d)` with the cache full: evict the node just before `tail`, which is **b**, and delete `b` from the map too. Then d goes to the front.',
      duration: 10000,
      checkpoint: { prompt: 'The order is a, c, b (front to back) and the cache is full. put(d) evicts which key?', options: ['a', 'c', 'b'], answer: 2, explanation: 'b sits at the back: it is the least recently used key, because get(a) moved a to the front.' },
    },
    { caption: 'Why **doubly** linked? To unlink a node from the middle you must point its previous node past it. The `prev` pointer hands you that node in O(1); with only `next` pointers you would walk from `head`, which is O(n).', duration: 11000 },
    { caption: 'Interview answer: a hash map from key to node gives O(1) lookup; a doubly linked list keeps nodes in order of use. `get` and `put` move the node to the front; when full, evict the node before `tail` and delete its key from the map. Both operations are O(1).', duration: 12000 },
  ],
  Scene,
});
