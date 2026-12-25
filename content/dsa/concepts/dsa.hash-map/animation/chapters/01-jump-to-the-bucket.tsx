'use client';
import { Box, Label, SceneTitle, Travel, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   hash function info · key in flight warning · stored pairs ink
 *   the bucket being used accent · found / O(1) success · not found / O(n) danger
 */

// Illustrative toy hash (sum of character codes) % 8: ann → 5, bob → 3, cat → 0, dan → 3.
const M = 8;
const BW = 112;
const bx = (i: number) => 70 + i * 122;
const BY = 590;
const MX = 500;
const MY = 330;

type Content = Readonly<Record<number, string>>;
const S1: Content = { 5: 'ann: 31' };
const S2: Content = { ...S1, 3: 'bob: 25', 0: 'cat: 7' };
const S5: Content = { ...S2, 3: 'bob: 99' };
const contentAt = (s: number): Content => (s >= 5 ? S5 : s >= 2 ? S2 : s >= 1 ? S1 : {});

// one or more keys travel through the hash function per step
const TRIPS: Record<number, { key: string; to: number }[]> = {
  1: [{ key: 'ann', to: 5 }],
  2: [{ key: 'bob', to: 3 }, { key: 'cat', to: 0 }],
  3: [{ key: 'bob', to: 3 }],
  5: [{ key: 'bob', to: 3 }],
  6: [{ key: 'dan', to: 3 }],
};
const ARRIVE = 2.4; // seconds until a single trip reaches its bucket

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const now = contentAt(s);
  const before = contentAt(s - 1);
  const trips = TRIPS[s] ?? [];
  const target = trips.length ? trips[trips.length - 1]!.to : -1;
  const summary = s >= 7;

  const op = c.pick({
    0: 'ages = {}',
    1: 'ages["ann"] = 31',
    2: 'ages["bob"] = 25;  ages["cat"] = 7',
    3: 'ages["bob"]',
    4: '',
    5: 'ages["bob"] = 99',
    6: 'ages.get("dan")',
  });
  const readout = c.pick({
    0: '',
    1: 'hash("ann") % 8 = 5',
    2: 'bob → 3     cat → 0',
    3: 'hash("bob") % 8 = 3',
    4: '',
    5: 'hash("bob") % 8 = 3: same key, replace value',
    6: 'hash("dan") % 8 = 3',
  });
  const result = c.pick<{ text: string; tone: Tone } | null>({
    0: null,
    3: { text: 'bucket 3: "bob" == "bob"  →  25', tone: 'success' },
    4: null,
    6: { text: 'bucket 3: "bob" == "dan"? no  →  not found', tone: 'danger' },
    7: null,
  });

  if (summary)
    return (
      <>
        <SceneTitle sub="an array of buckets plus a hash function">How a hash map works</SceneTitle>
        <Label x={500} y={220} size="lg" mono weight={650}>
          index = hash(key) % buckets
        </Label>
        <Box x={270} y={360} w={400} h={130} tone="success" fill="soft" label="put(key, value)" labelSize="md" sub="jump there; store, or replace if key matches" />
        <Box x={730} y={360} w={400} h={130} tone="success" fill="soft" label="get(key)" labelSize="md" sub="jump there; compare the key with ==" />
        <Label x={500} y={520} size="md" tone="success" weight={650}>
          O(1) on average, whatever the size
        </Label>
        <Label x={500} y={590} size="sm" tone="muted" wrap={820}>
          average, because two keys can share a bucket (a collision)
        </Label>
        <Label x={500} y={640} size="sm" tone="info" wrap={820}>
          Python dict and Java HashMap are hash maps
        </Label>
      </>
    );

  return (
    <>
      <SceneTitle sub="an array of buckets plus a hash function">How a hash map works</SceneTitle>

      <Label x={60} y={170} anchor="start" size="md" mono weight={650} tone="accent" show={op !== ''}>
        {op}
      </Label>

      <Box x={MX} y={MY} w={300} h={110} tone="info" fill="soft" label="hash(key) % 8" mono sub="toy hash, illustrative" />
      <Label x={MX} y={MY + 90} size="sm" mono tone="accent" show={readout !== ''} delay={1}>
        {readout}
      </Label>

      {/* step 4: the contrast with a plain list of pairs */}
      <Label x={500} y={170} size="sm" tone="danger" show={s === 4}>
        a list of pairs: compare entries one by one, O(n)
      </Label>
      <Label x={500} y={215} size="sm" tone="success" show={s === 4} delay={0.8}>
        a hash map: one hash, one jump, one compare, O(1)
      </Label>

      {trips.map((t, i) => (
        <Travel key={`${s}-${t.key}-${i}`} path={[[200, 215], [MX - 170, MY], [MX + 170, MY], [bx(t.to), MY + 60], [bx(t.to), BY - 50]]} label={t.key} tone="warning" w={70} h={34} duration={2} delay={0.4 + i * 0.9} absorb />
      ))}

      <Label x={40} y={BY - 70} anchor="start" size="sm" tone="muted">
        8 buckets
      </Label>
      {Array.from({ length: M }, (_, i) => {
        const changed = now[i] !== before[i];
        const hot = i === target && (s === 3 || s === 5 || s === 6);
        return (
          <Box key={`slot${i}`} x={bx(i)} y={BY} w={BW} h={72} tone={hot ? (s === 6 ? 'danger' : 'accent') : 'faint'} fill={hot ? 'soft' : 'surface'} glow={hot} glowTone={s === 6 ? 'danger' : 'accent'}>
            {now[i] && (
              <Label key={now[i]} x={0} y={0} size="sm" mono delay={changed ? ARRIVE + (s === 2 && i === 0 ? 0.9 : 0) : 0} from="scale">
                {now[i]!}
              </Label>
            )}
          </Box>
        );
      })}
      {Array.from({ length: M }, (_, i) => (
        <Label key={`ix${i}`} x={bx(i)} y={BY + 58} size="xs" mono tone="faint">
          {String(i)}
        </Label>
      ))}

      {result && (
        <Label x={500} y={690} size="sm" mono weight={650} tone={result.tone} delay={ARRIVE + 0.4}>
          {result.text}
        </Label>
      )}
    </>
  );
}

export default defineChapter({
  title: 'Jump to the bucket',
  steps: [
    { caption: 'A **hash map** stores key-value pairs. Inside it is just an **array of buckets**, here 8, plus a **hash function** that turns a key into a bucket index.', duration: 8500 },
    { caption: '`put("ann", 31)`: hash the key, take `% 8`, get **bucket 5**. Go straight there and store the pair. No other bucket is touched.', duration: 9000 },
    { caption: 'The same for `bob` (bucket 3) and `cat` (bucket 0). Each `put` is one hash plus one array jump.', duration: 8000 },
    {
      caption: '`get("bob")` repeats the same calculation, lands on bucket 3, and compares the stored key with `==`. They match, so it returns **25**.',
      checkpoint: {
        prompt: 'The map holds 3 entries in 8 buckets. How many buckets does get("bob") look at?',
        options: ['All 8, one by one', 'Just one: the bucket its hash points to', 'Half of them'],
        answer: 1,
        explanation: 'Same key, same hash, same bucket. The map recomputes where "bob" must be and looks only there.',
      },
      duration: 9000,
    },
    { caption: 'That is why it is **O(1)**: hashing a key and indexing an array take the same time with ten entries or ten million. A list of pairs would compare entries one by one: O(n).', duration: 9500 },
    { caption: '`put("bob", 99)` on a key that already exists lands on the same bucket, finds an equal key and **replaces** the value. A map never holds the same key twice.', duration: 9000 },
    { caption: '`get("dan")` also hashes to bucket 3, but the key there is "bob", not "dan". The `==` check is what tells them apart: "dan" is **not found**.', duration: 9000 },
    { caption: 'So `put` and `get` are one hash, one jump and one compare: **O(1) on average**. "Average" because different keys can share a bucket, a collision, which the next lessons handle.', duration: 9500 },
    { caption: 'Interview answer: a hash map is an array of buckets plus a hash function. put and get compute `hash(key) % buckets`, jump to that one bucket and compare keys with `==`, so both are O(1) on average, independent of size.', duration: 11000 },
  ],
  Scene,
});
