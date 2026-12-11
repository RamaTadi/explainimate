'use client';
import { Arrow, Box, Dim, Label, Meter, SceneTitle, Travel, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   buckets faint · stored keys ink · key in flight warning · the crowded chain danger
 *   the new, bigger table info · load-factor meter accent (danger past the threshold) · healthy result success
 */

// Integer keys: the hash of an integer is the number itself, so bucket = key % buckets.
const OLD_N = 4;
const NEW_N = 8;
const oldRowY = (b: number) => 250 + b * 86;
const newRowY = (b: number) => 205 + b * 56;
const OLD_BX = 110;
const NEW_BX = 600;
const oldNode = (b: number, k: number): [number, number] => [215 + k * 90, oldRowY(b)];
const newNode = (b: number, k: number): [number, number] => [685 + k * 82, newRowY(b)];

type Chains = Readonly<Record<number, readonly number[]>>;
const OLD: Record<number, Chains> = { 0: {}, 1: { 1: [5, 9] }, 2: { 1: [5, 9], 2: [2] }, 3: { 1: [5, 9, 13], 2: [2] } };
const NEW: Chains = { 1: [9], 2: [2], 5: [5, 13] };
const INSERTS: Record<number, number[]> = { 1: [5, 9], 2: [2], 3: [13] };
// rehash order: walk the old buckets, re-insert each key with key % 8
const MOVES: { key: number; from: [number, number]; to: [number, number] }[] = [
  { key: 5, from: oldNode(1, 0), to: newNode(5, 0) },
  { key: 9, from: oldNode(1, 1), to: newNode(1, 0) },
  { key: 13, from: oldNode(1, 2), to: newNode(5, 1) },
  { key: 2, from: oldNode(2, 0), to: newNode(2, 0) },
];

function Chain({ chains, n, rowY, bx, node, w, h, fresh, freshDelay, tone }: { chains: Chains; n: number; rowY: (b: number) => number; bx: number; node: (b: number, k: number) => [number, number]; w: number; h: number; fresh: readonly number[]; freshDelay: (key: number) => number; tone: (b: number) => Tone }) {
  return (
    <>
      {Array.from({ length: n }, (_, b) => (
        <Box key={`bk${b}`} x={bx} y={rowY(b)} w={w + 10} h={h} radius={8} label={String(b)} mono labelSize="sm" tone="faint" />
      ))}
      {Array.from({ length: n }, (_, b) =>
        (chains[b] ?? []).map((key, k) => {
          const [x, y] = node(b, k);
          const isFresh = fresh.includes(key);
          const d = isFresh ? freshDelay(key) : 0;
          const prev: [number, number] = k === 0 ? [bx + (w + 10) / 2, y] : [node(b, k - 1)[0] + w / 2, y];
          return (
            <g key={`n${key}`}>
              <Arrow from={prev} to={[x - w / 2, y]} tone="faint" trim={[2, 4]} delay={d} />
              <Box x={x} y={y} w={w} h={h} radius={8} label={String(key)} mono labelSize="sm" tone={tone(b)} fill="soft" delay={d} from="scale" />
            </g>
          );
        }),
      )}
    </>
  );
}

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const summary = s >= 7;
  const oldChains = OLD[Math.min(s, 3)]!;
  const rehashed = s >= 4;
  const items = c.pick({ 0: 0, 1: 2, 2: 3, 3: 4 });
  const buckets = rehashed ? NEW_N : OLD_N;
  const load = items / buckets;
  const inserts = INSERTS[s] ?? [];

  const op = c.pick({ 0: 'bucket = key % 4', 1: 'insert 5, insert 9', 2: 'insert 2', 3: 'insert 13', 4: 'grow to 8 buckets, rehash', 5: 'bucket = key % 8', 6: '' });

  if (summary)
    return (
      <>
        <SceneTitle sub="items / buckets, kept low by growing">Load factor and rehashing</SceneTitle>
        <Label x={500} y={220} size="lg" mono weight={650}>
          load factor = items / buckets
        </Label>
        <Box x={500} y={340} w={820} h={100} tone="danger" fill="soft" label="past the threshold (often 0.75): chains grow" labelSize="md" sub="lookups compare more keys" />
        <Box x={500} y={480} w={820} h={100} tone="info" fill="soft" label="double the buckets, re-insert every key" labelSize="md" sub="the index is hash % size, so keys move" />
        <Label x={500} y={600} size="sm" tone="success" wrap={820}>
          one rehash is O(n); doubling keeps inserts O(1) amortized
        </Label>
        <Label x={500} y={650} size="sm" tone="muted" wrap={820}>
          lower threshold: shorter chains, more memory
        </Label>
      </>
    );

  return (
    <>
      <SceneTitle sub="items / buckets, kept low by growing">Load factor and rehashing</SceneTitle>
      <Label x={60} y={155} anchor="start" size="md" mono weight={650} tone="accent" show={op !== ''}>
        {op}
      </Label>

      {/* old table, 4 buckets */}
      <Label x={OLD_BX - 50} y={200} anchor="start" size="sm" tone="muted">
        4 buckets
      </Label>
      <Dim when={rehashed} to={0.2}>
        <Chain chains={oldChains} n={OLD_N} rowY={oldRowY} bx={OLD_BX} node={oldNode} w={72} h={50} fresh={inserts} freshDelay={(key) => 1.3 + inserts.indexOf(key) * 0.8} tone={(b) => (s === 3 && b === 1 ? 'danger' : 'ink')} />
      </Dim>
      <Label x={oldNode(1, 2)[0] + 50} y={oldRowY(1)} anchor="start" size="sm" tone="danger" show={s === 3} delay={2.2}>
        chain of 3
      </Label>
      {inserts.map((key, i) => {
        const chain = oldChains[key % OLD_N] ?? [];
        const to = oldNode(key % OLD_N, chain.indexOf(key));
        return <Travel key={`ins${s}-${key}`} path={[[300, 160], [to[0], 195], to]} label={String(key)} tone="warning" w={52} h={34} duration={1.1} delay={0.3 + i * 0.8} absorb />;
      })}

      {/* new table, 8 buckets */}
      <Label x={NEW_BX - 40} y={165} anchor="start" size="sm" tone="info" show={rehashed}>
        8 buckets
      </Label>
      {rehashed && (
        <Chain chains={NEW} n={NEW_N} rowY={newRowY} bx={NEW_BX} node={newNode} w={64} h={42} fresh={s === 4 ? [5, 9, 13, 2] : []} freshDelay={(key) => 1.6 + MOVES.findIndex((m) => m.key === key) * 0.7} tone={() => (s >= 5 ? 'success' : 'info')} />
      )}
      {s === 4 && MOVES.map((m, i) => <Travel key={`mv${m.key}`} path={[m.from, [m.from[0], 600], [m.to[0] - 140, 600], m.to]} label={String(m.key)} tone="warning" w={52} h={34} duration={1.6} delay={0.3 + i * 0.7} absorb />)}
      <Label x={newNode(5, 1)[0] + 50} y={newRowY(5)} anchor="start" size="sm" tone="success" show={s === 5}>
        13 % 8 = 5
      </Label>
      <Label x={newNode(1, 0)[0] + 50} y={newRowY(1)} anchor="start" size="sm" tone="success" show={s === 5}>
        9 % 8 = 1
      </Label>

      {/* load-factor meter with the threshold */}
      <Meter x={110} y={675} w={380} value={Math.min(load, 1)} tone={load > 0.75 ? 'danger' : 'accent'} label="load factor" valueLabel={`${items} / ${buckets} = ${load.toFixed(2)}`} duration={0.8} delay={s >= 1 && s <= 3 ? 1.6 : 0.4} />
      <Arrow from={[110 + 0.75 * 380, 662]} to={[110 + 0.75 * 380, 705]} tone="danger" head="none" dashed draw={false} />
      <Label x={110 + 0.75 * 380} y={725} size="xs" tone="danger">
        threshold 0.75
      </Label>
      <Label x={560} y={680} anchor="start" size="sm" tone="muted" wrap={400} show={s === 6}>
        one rehash is O(n), but doubling makes it rare: O(1) amortized per insert
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Grow and rehash',
  steps: [
    { caption: 'A hash table with **4 buckets** that uses chaining. Keys are integers, and the hash of an integer is the number itself, so a key goes to bucket `key % 4`. The **load factor** is items divided by buckets.', duration: 10000 },
    { caption: 'Insert 5 and 9: both land in bucket 1, so the bucket holds a chain 5 → 9. Load factor: 2 / 4 = 0.5.', duration: 7500 },
    { caption: 'Insert 2: bucket 2. Load factor 3 / 4 = **0.75**, right at the threshold this table uses.', duration: 7000 },
    { caption: 'Insert 13: bucket 1 again, a chain of three. Load factor **1.0**, past the threshold. A lookup for 13 now compares three keys; crowding is eroding O(1).', duration: 9500 },
    {
      caption: 'So the table **grows**: a new array with **8 buckets**. Every key is inserted again with `key % 8`. That is **rehashing**.',
      checkpoint: {
        prompt: 'The table grows from 4 to 8 buckets. Can it copy bucket 1\'s chain straight into new bucket 1?',
        options: ['Yes: buckets keep their numbers', 'No: every key must be rehashed, its index depends on the bucket count'],
        answer: 1,
        explanation: 'A key\'s bucket is hash % size. With 8 buckets, 13 % 8 = 5, not 1. Copying chains unchanged would hide keys where lookups never look.',
      },
      duration: 9500,
    },
    { caption: 'Keys spread out: 9 stays in bucket 1, 13 moves to bucket 5 next to 5, 2 stays in 2. Longest chain: 2. Load factor 4 / 8 = **0.5**.', duration: 9000 },
    { caption: 'Rehashing touches every key, **O(n)**. But the size doubles each time, so it gets rarer as the table grows, just like a dynamic array: inserts stay **O(1) amortized**.', duration: 9500 },
    { caption: 'Trade-off: a lower threshold keeps chains short but wastes buckets; a higher one saves memory but slows lookups. Tables that probe instead of chaining usually resize earlier.', duration: 9500 },
    { caption: 'Interview answer: load factor is items divided by buckets. Past a threshold such as 0.75 the table doubles its buckets and rehashes every key, since the index depends on the size. One rehash is O(n), but inserts stay O(1) amortized and lookups O(1) on average.', duration: 12000 },
  ],
  Scene,
});
