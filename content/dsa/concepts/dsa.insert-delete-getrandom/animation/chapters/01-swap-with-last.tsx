'use client';
import { Arrow, Box, Cells, Label, Pointer, SceneTitle, Travel, cellX, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   array values ink · hash map entries (value → index) info
 *   the value moving or being added accent · the value being removed danger
 *   the random pick success
 */

const AX = 150; // array left edge
const AY = 290;
const CELL = 96;
const GAP = 10;
const cx = (i: number) => cellX(AX, i, CELL, GAP);

const MY = 540;
const mapX = (i: number) => 190 + i * 190;

const ITEMS: Record<number, string[]> = { 0: ['a', 'b', 'c'], 2: ['a', 'b', 'c', 'd'], 4: ['a', 'd', 'c'] };

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const card = s >= 7;
  const items = c.pick(ITEMS);
  const showArray = s >= 1;

  const hl: Record<number, Tone> = {};
  if (s === 2) hl[3] = 'accent';
  if (s === 3) {
    hl[1] = 'danger';
    hl[3] = 'accent';
  }
  if (s === 4) hl[1] = 'accent';
  if (s === 6) hl[2] = 'success';

  // map entries in a fixed order of first insertion
  const mapEntries = items.map((v, i) => ({ v, i })).sort((p, q) => p.v.localeCompare(q.v));

  return (
    <>
      <SceneTitle sub="an array for random picks, a map for finding positions">Insert, delete, getRandom in O(1)</SceneTitle>

      {!card && (
        <>
          {/* array */}
          <Label x={AX} y={AY - 90} anchor="start" size="sm" tone="muted" show={showArray}>items (array, no gaps)</Label>
          <Cells values={items} keys={items.map((v) => (s >= 4 && v === 'd' ? 'd-moved' : v))} x={AX} y={AY} cell={CELL} gap={GAP} highlight={hl} show={showArray} delay={s === 4 ? 1.1 : 0} />

          {/* shifting would be O(n) */}
          <Arrow from={[cx(2) + 10, AY + 80]} to={[cx(1) + 10, AY + 80]} tone="danger" show={s === 1} bend={-0.3} />
          <Label x={cx(1) + 60} y={AY + 130} size="sm" tone="danger" show={s === 1}>deleting from the middle shifts: O(n)</Label>

          {/* the last value travels into the hole */}
          {s === 4 && <Travel key="mv" path={[[cx(3), AY - 70], [cx(1), AY - 70]]} label="d" tone="accent" w={60} h={44} duration={1.2} absorb />}
          <Label x={cx(3)} y={AY - 70} size="sm" tone="danger" show={s === 3}>last</Label>
          <Box key="gone" x={cx(3) + 150} y={AY} w={140} h={60} label="b gone" mono labelSize="sm" tone="danger" fill="soft" show={s === 4} from="left" delay={1.2} />

          {/* random pick */}
          <Pointer x={cx(2)} y={AY + 70} dir="up" label="random index 2" tone="success" show={s === 6} />

          {/* hash map */}
          <Label x={AX - 40} y={MY - 70} anchor="start" size="sm" tone="info" show={s >= 0}>pos (hash map: value → index)</Label>
          {mapEntries.map(({ v, i }, slot) => {
            const t: Tone = (s === 2 && v === 'd') || (s === 4 && v === 'd') ? 'accent' : s === 3 && v === 'b' ? 'danger' : 'info';
            return <Box key={`m-${v}`} x={mapX(slot)} y={MY} w={150} h={64} label={showArray ? `${v} → ${i}` : v} mono labelSize="sm" tone={t} fill="soft" from="up" delay={s === 4 && v === 'd' ? 1.2 : 0} glow={s === 4 && v === 'd'} />;
          })}

          <Label x={500} y={660} size="sm" tone="ink" wrap={860} show={s === 0}>a hash map alone: keys have no numbered positions, so a random pick must list them, O(n)</Label>
          <Label x={500} y={660} size="sm" mono tone="accent" show={s === 2}>insert(d): append at index 3, pos[d] = 3</Label>
          <Label x={500} y={660} size="sm" mono tone="danger" show={s === 3}>remove(b): pos[b] = 1</Label>
          <Label x={500} y={660} size="sm" mono tone="accent" show={s === 4} delay={1.2}>items[1] = d · pos[d] = 1 · pop end · del pos[b]</Label>
          <Label x={500} y={660} size="sm" tone="ink" wrap={860} show={s === 5}>order changed, but a set has no order: only "no gaps" matters</Label>
          <Label x={500} y={660} size="sm" mono tone="success" show={s === 6}>get_random(): items[random index in 0..2]</Label>
        </>
      )}

      {card && (
        <>
          <Box x={500} y={290} w={760} h={90} tone="ink" fill="surface" label="array: random index → O(1) pick" labelSize="md" />
          <Box x={500} y={400} w={760} h={90} tone="info" fill="soft" label="map value → index: find any value in O(1)" labelSize="md" delay={0.3} />
          <Box x={500} y={510} w={760} h={90} tone="accent" fill="soft" label="remove: move last into the hole, pop the end" labelSize="md" delay={0.6} />
        </>
      )}
    </>
  );
}

export default defineChapter({
  title: 'Swap with the last',
  steps: [
    { caption: 'Goal: `insert`, `remove` and `get_random` (each value equally likely) all in O(1). A hash map inserts and removes in O(1), but its keys have no numbered positions, so a fair random pick would first list every key: O(n).', duration: 12000 },
    { caption: 'An **array** with no gaps fixes random picks: choose a random index from 0 to n - 1 in one step. But deleting from the middle of an array shifts every later item left, which is O(n).', duration: 10000 },
    { caption: 'So keep both. `items` holds the values; the map `pos` records each value\'s index. `insert(d)` appends d at index 3 and stores `pos[d] = 3`. Both steps are O(1).', duration: 10000 },
    { caption: '`remove(b)`: the map says b sits at index 1, found in O(1). Now we need to get rid of it **without shifting** c and d.', duration: 8000 },
    {
      caption: 'Move the **last** value, d, into b\'s slot and update `pos[d] = 1`. Then pop the end of the array, which moves nothing, and delete `pos[b]`. Constant work, no shifting.',
      duration: 11000,
      checkpoint: { prompt: 'How can we remove b from index 1 in O(1), without shifting c and d left?', options: ['Set items[1] to None and leave a gap', 'Move the last value into index 1, update its index in the map, then pop the end', 'Sort the array, then remove b'], answer: 1, explanation: 'Copying the last value into the hole keeps the array packed; popping the end is O(1). A gap would break get_random, because a random index could land on it.' },
    },
    { caption: 'The order changed from a, b, c, d to a, d, c. That is fine: a set has no order. What matters is that the array has **no gaps**, so every index points at a real value.', duration: 9000 },
    { caption: '`get_random()` picks a random index in 0..2 (here 2, illustrative) and returns `items[2]`, c. Each value has the same chance, 1 in 3.', duration: 8000 },
    { caption: 'Interview answer: a hash map alone cannot pick a random key in O(1), and an array alone cannot delete in O(1). Keep values in an array and value-to-index in a map. To remove, move the last value into the hole, update its index, and pop the end.', duration: 12000 },
  ],
  Scene,
});
