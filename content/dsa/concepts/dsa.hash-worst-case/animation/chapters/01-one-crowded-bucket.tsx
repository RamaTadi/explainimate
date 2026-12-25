'use client';
import { Arrow, Box, Label, SceneTitle, Sweep, Travel, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   buckets muted · stored keys ink · the key being looked up info
 *   entries compared during a lookup accent · found success · the crowded bucket / lost entry danger
 */

const BUCKET_X = 120;
const by = (i: number) => 205 + i * 60;
const nx = (j: number) => 235 + j * 92;
const GOOD = [3, 12, 25, 30, 47, 50];
const BAD = [8, 16, 24, 32, 40, 48];
const PX = 790;

function Chain({ keys, tone }: { keys: number[]; tone: (k: number, j: number) => Tone }) {
  // group keys by bucket (key % 8), draw each bucket's chain to the right
  const byBucket: number[][] = Array.from({ length: 8 }, () => []);
  for (const k of keys) byBucket[k % 8]!.push(k);
  return (
    <>
      {byBucket.map((list, b) =>
        list.map((k, j) => (
          <g key={k}>
            <Arrow from={[j === 0 ? BUCKET_X + 35 : nx(j - 1) + 38, by(b)]} to={[nx(j) - 38, by(b)]} tone="muted" trim={[2, 3]} delay={0.2 + j * 0.15} />
            <Box x={nx(j)} y={by(b)} w={76} h={46} label={String(k)} labelSize="sm" mono tone={tone(k, j)} delay={0.2 + j * 0.15} />
          </g>
        )),
      )}
    </>
  );
}

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const table = s <= 6 || s === 8;
  const keys = s >= 3 && s <= 6 ? BAD : s >= 1 && s <= 2 ? GOOD : [];
  const lookupGood = s === 2;
  const lookupBad = s === 5;

  return (
    <>
      <SceneTitle sub="O(1) is an average that assumes keys spread out">When a hash map turns O(n)</SceneTitle>

      {/* buckets */}
      {Array.from({ length: 8 }, (_, i) => (
        <Box key={`b${i}`} x={BUCKET_X} y={by(i)} w={70} h={46} label={String(i)} labelSize="sm" mono tone={i === 0 && s >= 3 && s <= 6 ? 'danger' : 'muted'} show={table} />
      ))}
      <Label x={BUCKET_X - 35} y={152} anchor="start" size="xs" tone="faint" show={table}>bucket = key % 8</Label>

      {s <= 6 && <Chain keys={keys} tone={(k) => (lookupGood && k === 50 ? 'success' : 'ink')} />}

      {/* right panel */}
      <Label x={PX} y={180} anchor="start" size="sm" tone="muted" show={s === 1} delay={1}>well spread:</Label>
      <Label x={PX} y={220} anchor="start" size="sm" tone="muted" show={s === 1} delay={1}>one key per bucket</Label>
      <Label x={PX} y={180} anchor="start" size="md" mono tone="info" show={lookupGood}>get(50)</Label>
      <Label x={PX} y={230} anchor="start" size="sm" mono tone="muted" show={lookupGood}>50 % 8 = 2</Label>
      <Label x={PX} y={290} anchor="start" size="sm" tone="success" show={lookupGood} delay={1}>1 comparison</Label>
      <Label x={PX} y={180} anchor="start" size="sm" tone="danger" wrap={190} show={s === 3 || s === 4} delay={1.2}>all multiples of 8: remainder 0</Label>

      {/* lookup 48 in the crowded bucket */}
      <Sweep values={lookupBad ? [0, 6] : [0]} duration={3} delay={0.6} ease="linear" show={lookupBad}>
        {(v) => {
          const n = Math.min(6, Math.ceil(v));
          return (
            <>
              {BAD.map((k, j) => (
                <Box key={`c${k}`} x={nx(j)} y={by(0)} w={76} h={46} label={String(k)} labelSize="sm" mono tone={j < n ? (j === 5 ? 'success' : 'accent') : 'ink'} glow={j === 5 && n === 6} glowTone="success" />
              ))}
              <Label x={PX} y={180} anchor="start" size="md" mono tone="info">get(48)</Label>
              <Label x={PX} y={240} anchor="start" size="sm" tone="muted">comparisons</Label>
              <Label x={PX} y={290} anchor="start" size="xl" mono tone={n === 6 ? 'danger' : 'accent'} weight={650}>{String(n)}</Label>
            </>
          );
        }}
      </Sweep>
      <Label x={PX} y={180} anchor="start" size="sm" tone="danger" wrap={190} show={s === 6}>n keys in one bucket</Label>
      <Label x={PX} y={250} anchor="start" size="sm" tone="danger" wrap={190} show={s === 6}>n comparisons: O(n)</Label>
      <Label x={PX} y={330} anchor="start" size="sm" tone="muted" wrap={190} show={s === 6} delay={0.6}>just a list scan</Label>

      {/* step 7: causes and defences */}
      <Label x={60} y={190} anchor="start" size="md" tone="danger" show={s === 7}>what crowds one bucket</Label>
      <Label x={80} y={245} anchor="start" size="sm" tone="ink" show={s === 7} delay={0.2}>a weak hash, or keys sharing a pattern it cannot break up</Label>
      <Label x={80} y={290} anchor="start" size="sm" tone="ink" show={s === 7} delay={0.4}>an attacker sending keys chosen to collide</Label>
      <Label x={60} y={380} anchor="start" size="md" tone="success" show={s === 7} delay={0.8}>how real maps defend</Label>
      <Label x={80} y={435} anchor="start" size="sm" tone="ink" show={s === 7} delay={1}>hashes that mix every part of the key</Label>
      <Label x={80} y={480} anchor="start" size="sm" tone="ink" show={s === 7} delay={1.2}>a random hash seed chosen at program start</Label>
      <Label x={80} y={525} anchor="start" size="sm" tone="ink" show={s === 7} delay={1.4}>growing the table so buckets stay short</Label>
      <Label x={80} y={570} anchor="start" size="sm" tone="ink" show={s === 7} delay={1.6}>some turn a long bucket into a tree: O(log n)</Label>

      {/* step 8: a key that changes */}
      {s === 8 && <Box x={nx(0)} y={by(3)} w={110} h={46} label="[1, 2]" labelSize="sm" mono tone="danger" />}
      <Arrow from={[BUCKET_X + 35, by(3)]} to={[nx(0) - 55, by(3)]} tone="muted" trim={[2, 3]} show={s === 8} />
      <Label x={600} y={215} anchor="start" size="sm" tone="muted" wrap={340} show={s === 8}>filed while the key was [1, 2]: its hash picked bucket 3</Label>
      <Label x={600} y={320} anchor="start" size="sm" tone="info" wrap={340} show={s === 8} delay={0.8}>the key changes to [1, 2, 3]: new hash, bucket 6</Label>
      {s === 8 && <Travel key="mut" path={[[590, 380], [nx(0), 380], [nx(0), by(6)]]} label="get" tone="info" delay={1.4} duration={1.4} />}
      <Label x={nx(1) + 40} y={by(6)} anchor="start" size="sm" tone="danger" show={s === 8} delay={3}>empty: entry lost</Label>
      <Label x={600} y={660} anchor="start" size="xs" tone="faint" show={s === 8}>bucket numbers illustrative</Label>

      {/* step 9: summary */}
      <Label x={500} y={300} size="md" tone="ink" wrap={860} show={s >= 9}>O(1) on average: the hash spreads keys out</Label>
      <Label x={500} y={380} size="md" tone="danger" wrap={860} show={s >= 9} delay={0.3}>all keys in one bucket: O(n) per lookup</Label>
      <Label x={500} y={460} size="sm" tone="muted" wrap={860} show={s >= 9} delay={0.6}>good hashes, random seeds and resizing keep it rare; keys must not change</Label>
    </>
  );
}

export default defineChapter({
  title: 'One crowded bucket',
  steps: [
    { caption: 'A toy hash map with 8 **buckets**. The hash is *key % 8*, the remainder after dividing by 8, and each bucket holds a chain: a short list of the entries that landed there.', duration: 9500 },
    { caption: 'Insert 3, 12, 25, 30, 47 and 50. Their remainders are all different, so every key gets a bucket of its own.', duration: 7500 },
    { caption: '`get(50)`: 50 % 8 = 2, so the map checks bucket 2 and finds 50 at once. One comparison. This is the O(1) everyone quotes.', duration: 8500 },
    { caption: 'Now a different map gets the keys 8, 16, 24, 32, 40 and 48.', duration: 5000 },
    { caption: 'Every one of them is a multiple of 8, so every remainder is 0. All six keys pile into **bucket 0**, one long chain, while seven buckets sit empty.', duration: 9000 },
    {
      caption: '`get(48)` goes to bucket 0 and must compare 48 with each entry in the chain: 8, 16, 24, 32, 40, then 48. **Six comparisons** for six keys.',
      checkpoint: {
        prompt: 'All six keys sit in bucket 0. How many comparisons does `get(48)` need?',
        options: ['1, hashing is O(1)', '3, on average', '6, one per entry ahead of it'],
        answer: 2,
        explanation: 'The hash only picks the bucket. Inside it, the map compares the key with each entry in turn, and 48 is the last of six.',
      },
      duration: 10000,
    },
    { caption: 'With n keys in one bucket, a lookup makes n comparisons: **O(n)**, no better than scanning a list. Inserting n such keys costs O(n²) in total.', duration: 8500 },
    { caption: 'What crowds a bucket: a weak hash, keys with a pattern it cannot break up, or an attacker choosing colliding keys. Real maps use well-mixed hashes, a random seed per run and resizing; some turn a long bucket into a tree.', duration: 12000 },
    { caption: 'A second way to break a map: change a key after inserting it. The entry was filed under its old hash. The new hash sends the lookup to a different bucket, and the entry is lost. That is why keys must be **immutable**.', duration: 12000 },
    { caption: 'Interview answer: hash map operations are O(1) on average because the hash spreads keys across buckets. If many keys collide, a lookup scans them all: O(n) worst case. Good hashing and resizing keep it rare.', duration: 10500 },
  ],
  Scene,
});
