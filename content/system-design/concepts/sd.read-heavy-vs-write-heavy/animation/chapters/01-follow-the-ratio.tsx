'use client';
import { Arrow, Label, NetNode, SceneTitle, Swimlane, Table, Travel, defineChapter, useLessonClock, type Point } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   read-heavy lane info · write-heavy lane warning
 *   reads in flight info · writes in flight warning
 *   a design tool that fixes the load (cache, replica, queue, shard) success · an overloaded database danger
 * Ratios (100:1 and 1:50) are illustrative.
 */

const L = 265; // left lane centre
const R = 735; // right lane centre
const TOP = 275;
const MID = 425;
const DB_Y = 595;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const lanes = s <= 7;
  const leftFocus = s >= 1 && s <= 3;
  const rightFocus = s >= 4 && s <= 7;
  const cache = s >= 2 && lanes;
  const replicas = s >= 3 && lanes;
  const leftDbHot = s === 1;
  const queue = s >= 6 && lanes;
  const shards = s >= 7 && lanes;
  const rightDbHot = s === 4 || s === 5;
  const leftDbX = replicas ? 140 : L;

  const reads = (k: string, to: Point, n: number, d = 0) =>
    Array.from({ length: n }, (_, i) => <Travel key={`${k}${s}-${i}`} path={[[L + (i % 3 - 1) * 30, TOP + 45], to]} size="xs" w={24} h={16} tone="info" absorb delay={d + i * 0.25} duration={0.9} />);
  const writes = (k: string, path: (i: number) => Point[], n: number, d = 0) =>
    Array.from({ length: n }, (_, i) => <Travel key={`${k}${s}-${i}`} path={path(i)} size="xs" w={24} h={16} tone="warning" absorb delay={d + i * 0.2} duration={1} />);

  return (
    <>
      <SceneTitle sub="what the system mostly does decides which tools help">Read-heavy vs write-heavy</SceneTitle>

      <Swimlane x={40} y={140} w={450} h={570} title="news site" sub="100 reads : 1 write" tone="info" active={leftFocus} dim={rightFocus} show={lanes} />
      <Swimlane x={510} y={140} w={450} h={570} title="sensor platform" sub="1 read : 50 writes" tone="warning" active={rightFocus} dim={leftFocus} show={lanes} />

      {/* read-heavy lane */}
      <NetNode kind="user" x={L} y={TOP} size={76} label="readers" show={lanes} />
      <NetNode kind="cache" x={L} y={MID} size={76} label="cache" sub="hits: no DB trip" tone="success" glow={s === 2} show={cache} />
      <NetNode kind="db" x={leftDbX} y={DB_Y} size={76} label={replicas ? 'primary' : 'database'} tone={leftDbHot ? 'danger' : 'ink'} glow={leftDbHot} show={lanes} />
      <NetNode kind="db" x={290} y={DB_Y} size={76} label="replica" tone="success" show={replicas} delay={0.3} />
      <NetNode kind="db" x={420} y={DB_Y} size={76} label="replica" tone="success" show={replicas} delay={0.5} />
      <Arrow from={[180, DB_Y]} to={[250, DB_Y]} tone="success" dashed show={replicas} delay={0.7} />
      {s === 1 && reads('r1', [L, DB_Y - 45], 6)}
      {s === 2 && reads('r2', [L, MID - 42], 6)}
      {s === 3 && reads('r3', [L, MID - 42], 4)}
      {s === 3 && <Travel key="miss" path={[[L + 40, MID + 40], [420, DB_Y - 45]]} label="miss" size="xs" tone="info" absorb delay={1.2} duration={1} />}
      {s === 3 && <Travel key="w1" path={[[L - 50, TOP + 40], [140, DB_Y - 45]]} label="write" size="xs" tone="warning" absorb delay={1.6} duration={1.1} />}

      {/* write-heavy lane */}
      <NetNode kind="client" x={R} y={TOP} size={76} label="devices" show={lanes} />
      <NetNode kind="cache" x={R + 130} y={MID} size={70} label="cache?" tone="danger" show={s === 5} delay={0.2} />
      <NetNode kind="queue" x={R} y={MID} size={76} label="queue" sub="absorbs bursts" tone="success" glow={s === 6} show={queue} />
      <NetNode kind="db" x={R} y={DB_Y} size={76} label={shards ? 'shard B' : 'database'} tone={rightDbHot ? 'danger' : shards ? 'success' : 'ink'} glow={rightDbHot} show={lanes} />
      <NetNode kind="db" x={R - 145} y={DB_Y} size={76} label="shard A" tone="success" show={shards} delay={0.3} />
      <NetNode kind="db" x={R + 145} y={DB_Y} size={76} label="shard C" tone="success" show={shards} delay={0.5} />
      {s === 4 && writes('w4', (i) => [[R + (i % 3 - 1) * 30, TOP + 45], [R, DB_Y - 45]], 8)}
      {s === 5 && writes('w5', (i) => [[R + (i % 2) * 20, TOP + 45], [R + 130, MID - 38], [R + 130, MID + 38], [R + 20, DB_Y - 45]], 5, 0.4)}
      <Label x={R - 125} y={MID + 10} size="xs" tone="danger" wrap={170} show={s === 5} delay={1.6}>
        every write still reaches the DB
      </Label>
      {s === 6 && writes('w6', (i) => [[R + (i % 3 - 1) * 30, TOP + 45], [R, MID - 42]], 8)}
      {s === 6 && <Travel key="batch" path={[[R, MID + 42], [R, DB_Y - 45]]} label="batch" size="xs" tone="warning" absorb delay={1.8} duration={0.9} />}
      {s === 7 && writes('w7', (i) => [[R, MID + 42], [R + (i % 3 - 1) * 145, DB_Y - 45]], 6, 0.2)}

      <Table
        x={60}
        y={180}
        columns={['', 'read-heavy', 'write-heavy']}
        colW={[200, 330, 340]}
        rowH={66}
        rows={[
          ['example', 'news, catalogue', 'sensors, logs, clicks'],
          ['cache', 'big win', 'no help'],
          ['replicas', 'more read power', 'more work per write'],
          ['main tools', 'cache, replicas, CDN', 'queue, batches, shards'],
        ]}
        highlightRows={{ 3: 'accent' }}
        show={s === 8}
      />
      <Label x={500} y={430} size="md" wrap={840} show={s === 9} delay={0.2}>
        Find the read/write ratio first. Read-heavy: caches, replicas and a CDN so reads skip the database. Write-heavy: queues, batching and sharding, because writes cannot be cached away.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Follow the ratio',
  steps: [
    { caption: 'A **read** fetches data; a **write** stores or changes it. A news site does about 100 reads per write. A sensor platform does the opposite: about 50 writes per read. Same database, very different load.', duration: 12000 },
    { caption: 'On the news site, every reader asks the database for the same few articles. The database does the same work again and again and becomes the bottleneck.', duration: 9500 },
    { caption: 'A **cache** keeps recently read articles in fast memory. Most reads become cache hits and never reach the database. For read-heavy systems, this is the biggest single win.', duration: 10500 },
    { caption: 'Add **read replicas**: copies of the database that answer reads. The rare write goes to the primary, which copies it to the replicas. Cache misses spread across the replicas.', duration: 11000 },
    { caption: 'Now the sensor platform. Thousands of devices report every few seconds, and every report is a write. The single database is overwhelmed by writes, not reads.', duration: 10000 },
    {
      caption: 'A cache does **not** help here. A write cannot be served from memory: the data must still be stored, so every write still reaches the database. Replicas make it worse, because each copy must apply every write.',
      duration: 12500,
      checkpoint: {
        prompt: 'The sensor platform\'s database is overloaded by writes. Will putting a cache in front of it fix that?',
        options: ['Yes: the cache answers the requests instead', 'No: every write must still be stored in the database', 'Yes, if the cache is big enough'],
        answer: 1,
        explanation: 'Caches save repeated reads. A write has to be stored durably, so it passes through to the database whatever sits in front.',
      },
    },
    { caption: 'Write-heavy tools are different. A **queue** takes writes as fast as they arrive and smooths out bursts. Workers take them off the queue and write them to the database in batches.', duration: 10500 },
    { caption: '**Sharding** splits the data by a key, such as device id, across several databases. Each shard takes only its part of the writes, so write capacity grows with every shard you add.', duration: 10500 },
    { caption: 'Side by side: read-heavy systems win with caches, replicas and a CDN. Write-heavy systems need queues, batching and sharding. Many real systems are mixed, so check the ratio per feature.', duration: 11000 },
    { caption: 'The interview answer: I first find the read/write ratio. Reads I stop early with caches, replicas and a CDN. Writes cannot be cached away, so I buffer them with queues, batch them and shard the data.', duration: 11000 },
  ],
  Scene,
});
