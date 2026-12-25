'use client';
import { Box, Cells, Label, SceneTitle, Travel, cellX, defineChapter, useLessonClock } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   keys waiting ink · the hash function (machine) info · a key in flight warning
 *   the bucket it lands in accent · good spread success · clumping (bad hash) danger
 */

// Illustrative toy hash: sum of character codes, then % 8.
const toy = (k: string) => [...k].reduce((a, ch) => a + ch.charCodeAt(0), 0);
const KEYS = ['cat', 'dog', 'ant', 'bee', 'yak', 'emu'];
const M = 8;
const bucketOf = (k: string) => toy(k) % M; // cat 0, dog 2, ant 3, bee 4, yak 5, emu 7

const KX = 110;
const keyY = (i: number) => 190 + i * 56;
const MX = 470; // machine centre
const MY = 340;
const BX = 120; // buckets
const BY = 640;
const BCELL = 86;
const BGAP = 6;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const bad = s === 5;
  const summary = s >= 6;

  // which keys are stored (good hash)
  const stored = c.pick<string[]>({ 0: [], 2: ['cat'], 4: KEYS });
  const flying = c.pick<string[]>({ 0: [], 1: ['cat'], 2: ['cat'], 3: ['cat'], 4: KEYS.slice(1), 5: KEYS, 6: [] });

  // keys already sitting in buckets when the step starts; new arrivals land after their trip
  const settled = c.pick<string[]>({ 0: [], 3: ['cat'], 5: [], 6: KEYS });
  const arriving = stored.filter((k) => !settled.includes(k) && !bad);
  const buckets: (string | null)[] = Array.from({ length: M }, () => null);
  if (!bad) for (const k of settled) buckets[bucketOf(k)] = k;

  const hl: Record<number, 'accent' | 'success' | 'danger'> = {};
  if (s === 2 || s === 3) hl[0] = 'accent';
  if (s === 4) KEYS.forEach((k) => (hl[bucketOf(k)] = 'success'));
  if (bad) hl[3] = 'danger';

  const readout = c.pick({
    0: '',
    1: 'hash("cat") = 99 + 97 + 116 = 312',
    2: '312 % 8 = 0   →   bucket 0',
    3: 'hash("cat") = 312 again   →   bucket 0 again',
    4: 'dog → 2   ant → 3   bee → 4   yak → 5   emu → 7',
    5: 'len(key) = 3 for every key   →   all in bucket 3',
  });

  if (summary)
    return (
      <>
        <SceneTitle sub="compute where a key goes instead of searching for it">Hash functions</SceneTitle>
        <Label x={500} y={210} size="lg" mono weight={650}>
          index = hash(key) % buckets
        </Label>
        <Box x={190} y={370} w={280} h={140} tone="success" fill="soft" label="deterministic" labelSize="md" sub="same key, same number" />
        <Box x={500} y={370} w={280} h={140} tone="success" fill="soft" label="fast" labelSize="md" sub="a few steps per key" />
        <Box x={810} y={370} w={280} h={140} tone="success" fill="soft" label="spreads keys" labelSize="md" sub="few keys share a bucket" />
        <Label x={500} y={540} size="sm" tone="muted" wrap={820}>
          different keys can still share a bucket: a collision
        </Label>
        <Label x={500} y={600} size="sm" tone="info" wrap={820}>
          in practice: Python hash(), Java hashCode()
        </Label>
      </>
    );

  return (
    <>
      <SceneTitle sub="compute where a key goes instead of searching for it">Hash functions</SceneTitle>

      {/* keys waiting on the left */}
      {KEYS.map((k, i) => (
        <Box key={k} x={KX} y={keyY(i)} w={96} h={48} label={`"${k}"`} mono labelSize="sm" tone="muted" opacity={stored.includes(k) && !bad ? 0.3 : 1} />
      ))}

      {/* the machine */}
      <Box x={MX} y={MY} w={300} h={130} tone={bad ? 'danger' : 'info'} fill="soft" label={bad ? 'len(key)' : 'hash(key)'} mono sub={bad ? 'a BAD hash function' : 'adds character codes'} glow={s === 1} glowTone="info" />
      <Label x={MX} y={MY + 100} size="xs" tone="faint" show={!bad}>
        toy hash, illustrative only
      </Label>

      <Label x={640} y={200} anchor="start" size="sm" mono tone={bad ? 'danger' : 'accent'} wrap={340} show={readout !== ''} delay={s === 1 ? 1.2 : 0.3}>
        {readout}
      </Label>

      {/* keys travelling through the machine to their bucket */}
      {flying.map((k, i) => {
        const b = bad ? 3 : bucketOf(k);
        const y0 = keyY(KEYS.indexOf(k));
        const path: [number, number][] =
          s === 1
            ? [[KX + 60, y0], [MX - 150, MY], [MX - 20, MY]]
            : [[KX + 60, y0], [MX - 150, MY], [MX + 150, MY], [cellX(BX, b, BCELL, BGAP), MY], [cellX(BX, b, BCELL, BGAP), BY - 50]];
        return <Travel key={`${s}-${k}`} path={path} label={k} tone="warning" w={70} h={34} duration={s === 1 ? 1.2 : 2} delay={0.3 + i * 0.45} absorb />;
      })}

      {/* buckets */}
      <Cells values={buckets} keys={Array.from({ length: M }, (_, i) => `b${i}`)} x={BX} y={BY} cell={BCELL} gap={BGAP} highlight={hl} label="8 buckets (an array)" />
      {arriving.map((k, i) => (
        <Box key={`land-${k}`} x={cellX(BX, bucketOf(k), BCELL, BGAP)} y={BY} w={BCELL} h={BCELL} radius={8} label={k} mono tone={s === 4 ? 'success' : 'accent'} fill="soft" delay={2.3 + i * 0.45} from="scale" />
      ))}
      <Box x={cellX(BX, 3, BCELL, BGAP)} y={BY} w={BCELL} h={BCELL} radius={8} label="x6" mono tone="danger" fill="soft" glow glowTone="danger" show={bad} delay={2.3} from="scale" />
      <Label x={940} y={BY - 70} anchor="end" size="sm" tone="success" show={s === 4} delay={3.2}>
        six keys, six buckets
      </Label>
      <Label x={940} y={BY - 70} anchor="end" size="sm" tone="danger" show={bad} delay={3}>
        finding a key = scanning the pile
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'From key to bucket',
  steps: [
    { caption: 'We want to store keys in an array of 8 **buckets** and later find any key without searching. We need a rule that turns a key straight into a bucket number.', duration: 8500 },
    { caption: 'That rule is a **hash function**: it turns a key into an integer, its **hash**. Our toy version adds up the character codes: "cat" becomes 99 + 97 + 116 = **312**.', duration: 9500 },
    { caption: 'To fit 8 buckets, take the remainder: 312 % 8 = **0**. The remainder is always 0 to 7, a valid index, so "cat" goes into bucket 0.', duration: 8500 },
    {
      caption: 'Later we look for "cat" again. The function gives 312 again, so bucket 0 again. Same key, same number: that is why you can **recompute** instead of search.',
      checkpoint: {
        prompt: 'Later we hash "cat" again to find it. Which bucket does it point to?',
        options: ['Bucket 0 again', 'Any bucket: it is random', 'The next free bucket'],
        answer: 0,
        explanation: 'A hash function is deterministic: the same key always gives the same number, so the same bucket. That is the whole point.',
      },
      duration: 9000,
    },
    { caption: 'The other keys go through the same machine: dog → 2, ant → 3, bee → 4, yak → 5, emu → 7. A **good** hash **spreads** keys across the buckets.', duration: 9000 },
    { caption: 'Now a **bad** hash: the length of the word. Every key has length 3, so all six pile into bucket 3. Finding one means scanning the pile, and the speed is gone.', duration: 9500 },
    { caption: 'A good hash function is **deterministic**, **fast**, and **spreads** keys evenly. Different keys can still share a bucket, a collision, but rarely. Real code uses the built-in `hash()` or `hashCode()`.', duration: 10000 },
    { caption: 'Interview answer: a hash function turns a key into a number, and `hash % bucket count` picks the array slot, so a key\'s position is computed, not searched for. A good one is deterministic, fast and spreads keys evenly.', duration: 10500 },
  ],
  Scene,
});
