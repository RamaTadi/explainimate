'use client';
import { Box, Label, Meter, NetNode, SceneTitle, Swimlane, Travel, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   writes in flight warning · partitions ink · the hot partition and throttled writes danger
 *   sharded keys and the fix success · reads that gather the shards info
 * Traffic numbers are illustrative; the per-partition ceiling is approximate.
 */

const LANE_X = [50, 285, 520, 755];
const LANE_W = 195;
const LANE_Y = 380;
const LANE_H = 300;
const cx = (l: number) => LANE_X[l]! + LANE_W / 2;
const SRC_Y = 235;
const HOT = 1;
// write sharding: song_7-0..3 hash to partitions 0..3 (illustrative)
const SHARD_LANE = [2, 0, 3, 1];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const lanes = s <= 5;
  const even = s === 0;
  const hot = s >= 1 && s <= 3;
  const sharded = s === 4 || s === 5;

  const load = (l: number) => {
    if (even) return 0.35;
    if (hot) return l === HOT ? (s >= 2 ? 1 : 0.6) : 0.05;
    if (sharded) return 0.375;
    return 0;
  };
  const tone = (l: number): Tone => (hot && l === HOT && s >= 2 ? 'danger' : sharded ? 'success' : 'ink');

  return (
    <>
      <SceneTitle sub="each partition has its own ceiling">Hot partitions</SceneTitle>

      <NetNode kind="user" x={500} y={SRC_Y - 10} size={64} tone="warning" label={sharded ? 'votes, random suffix' : hot ? 'votes: all for song_7' : 'many users, many keys'} show={lanes && s !== 5} />
      <NetNode kind="client" x={500} y={SRC_Y - 10} size={64} tone="info" label="read: total votes for song_7" show={s === 5} />

      {LANE_X.map((x, l) => (
        <Swimlane key={`p${l}`} x={x} y={LANE_Y} w={LANE_W} h={LANE_H} title={`partition ${l + 1}`} tone={tone(l)} active={(hot && l === HOT && s >= 2) || sharded} focusDelay={s === 2 ? 1.2 : 0} show={lanes} />
      ))}
      {LANE_X.map((x, l) => (
        <Meter key={`m${l}`} x={x + 18} y={LANE_Y + LANE_H - 45} w={LANE_W - 36} value={load(l)} tone={tone(l) === 'ink' ? 'muted' : tone(l)} label={load(l) >= 1 ? 'at ceiling' : 'load'} duration={1.6} delay={s === 2 ? 0.4 : 0.8} show={lanes} />
      ))}
      <Label x={500} y={LANE_Y + LANE_H + 40} size="xs" tone="muted" show={lanes}>
        ceiling per partition: about 1,000 writes per second, whatever the table total
      </Label>

      {/* step 0: even traffic */}
      {even && [0, 1, 2, 3, 4, 5, 6, 7].map((k) => (
        <Travel key={`e${k}`} path={[[500, SRC_Y + 30], [cx(k % 4), LANE_Y + 10]]} size="xs" tone="warning" label={`u${k + 3}`} absorb delay={0.3 + k * 0.3} duration={1.2} />
      ))}
      {/* steps 1-3: every write uses song_7 */}
      {hot && [0, 1, 2, 3, 4, 5, 6, 7].map((k) => (
        <Travel key={`h${s}${k}`} path={[[500, SRC_Y + 30], [cx(HOT), LANE_Y + 10]]} size="xs" tone="warning" label="song_7" absorb delay={0.3 + k * 0.28} duration={1.1} />
      ))}
      {s === 2 && [0, 1, 2].map((k) => (
        <Travel key={`t${k}`} path={[[cx(HOT) + 40, LANE_Y + 50], [cx(HOT) + 110, LANE_Y - 60]]} size="xs" tone="danger" label="refused" delay={1.6 + k * 0.5} duration={1} absorb />
      ))}
      <Box x={cx(HOT)} y={LANE_Y + 120} w={170} h={50} label="throttled" labelSize="sm" tone="danger" fill="soft" glow glowTone="danger" show={s === 2} delay={1.4} />
      <Box x={cx(HOT)} y={LANE_Y + 120} w={170} h={50} label="still capped" labelSize="sm" tone="danger" fill="soft" show={s === 3} />
      <Label x={500} y={LANE_Y - 38} size="sm" tone="muted" show={s === 2} delay={2.2}>
        partitions 1, 3, 4 idle
      </Label>
      <Box x={500} y={338} w={820} h={50} label="DynamoDB lends spare capacity to busy partitions and can split them" labelSize="xs" tone="ink" show={s === 3} />

      {/* steps 4-5: write sharding */}
      {sharded && SHARD_LANE.map((l, k) => (
        <Box key={`sh${k}`} x={cx(l)} y={LANE_Y + 110} w={160} h={46} label={`song_7-${k}`} mono labelSize="xs" tone="success" fill="soft" show delay={s === 4 ? 1 + k * 0.25 : 0} />
      ))}
      {s === 4 && [0, 1, 2, 3, 4, 5, 6, 7].map((k) => (
        <Travel key={`w${k}`} path={[[500, SRC_Y + 30], [cx(SHARD_LANE[k % 4]!), LANE_Y + 10]]} size="xs" tone="warning" label={`song_7-${k % 4}`} absorb delay={0.3 + k * 0.28} duration={1.2} />
      ))}
      {s === 5 && SHARD_LANE.map((l, k) => (
        <Travel key={`r${k}`} path={[[cx(l), LANE_Y + 90], [500 + (k - 1.5) * 30, SRC_Y + 30]]} size="xs" tone="info" label={`+${[410, 380, 365, 345][k]}`} absorb delay={0.4 + k * 0.4} duration={1.3} />
      ))}
      <Box x={840} y={SRC_Y - 10} w={240} h={50} label="sum = 1,500" labelSize="sm" tone="info" fill="soft" show={s === 5} delay={2.6} />

      {/* step 6: key design rules */}
      {['many distinct values, used evenly (user id, order id)', 'avoid: today\'s date, a status, one global counter', 'list access patterns first, then pick keys', 'one key still too hot? shard it, gather on read'].map((t, i) => (
        <Box key={`k${i}`} x={500} y={240 + i * 105} w={860} h={80} label={t} labelSize="sm" tone={i === 1 ? 'danger' : 'success'} fill="soft" show={s === 6} delay={i * 0.35} />
      ))}

      <Label x={500} y={420} size="md" wrap={820} show={s === 7} delay={0.2}>
        Each partition has its own ceiling, so one skewed key throttles while the table has room. Spread traffic with good keys, or shard the hot key and combine on read.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'One hot key',
  steps: [
    { caption: 'A table is spread over **partitions**, here four. Each has its own ceiling, about 1,000 writes per second. With many users and many different keys, writes hash all over the place and every partition does a fair share.', duration: 13500 },
    { caption: 'A voting app uses `song_id` as the partition key. One song goes viral: 1,500 votes a second, **all** with the key `song_7`. The same key always hashes to the same partition.', duration: 12000 },
    {
      caption: 'Partition 2 hits its ceiling and **throttles** the rest of the votes, while partitions 1, 3 and 4 sit idle. The table as a whole had room for about 4,000 writes a second. This is a **hot partition**.',
      duration: 14000,
      checkpoint: {
        prompt: 'The table can take about 4,000 writes a second in total. 1,500 writes a second arrive, all with the key song_7. Are any throttled?',
        options: ['No, 1,500 is well under 4,000', 'Yes, they all land on one partition, which tops out near 1,000', 'Only reads are affected'],
        answer: 1,
        explanation: 'Capacity is spread over partitions, and one key value lives in one partition, so its ceiling is what counts.',
      },
    },
    { caption: 'DynamoDB helps on its own: it lends unused capacity to busy partitions and can split a busy partition. That smooths uneven traffic, but traffic for **one key value** is still bounded by what one partition can serve.', duration: 13000 },
    { caption: 'The fix is **write sharding**: write each vote to `song_7-0` … `song_7-3`, picking the suffix at random. Four key values hash to four partitions, so the 1,500 writes spread out and nothing throttles.', duration: 13500 },
    { caption: 'The price is on the read side: to get the total for `song_7`, query every suffix and add the results. You trade extra read work and code for write throughput.', duration: 11000 },
    { caption: 'Key design rules: pick a partition key with many values used evenly; avoid dates, statuses and global counters as partition keys; start from the access patterns; shard only a key that is still too hot. Check with CloudWatch throttling metrics.', duration: 14000 },
    { caption: 'The interview answer: each partition has its own throughput ceiling, so a skewed partition key throttles one partition while the table has spare capacity. Fix it with high-cardinality, evenly used keys, or shard the hot key and combine on read.', duration: 13000 },
  ],
  Scene,
});
