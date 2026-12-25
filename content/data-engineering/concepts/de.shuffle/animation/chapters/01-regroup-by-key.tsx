'use client';
import { Box, Cells, CodeBlock, Label, Meter, SceneTitle, Swimlane, Travel, cellX, defineChapter, useLessonClock } from '@/lesson';
import type { Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   city of a row: Pune accent · Goa info · Delhi success
 *   map side (stage 1) muted · reduce side (stage 2) warning · costs (disk, network) danger
 */

type City = 'P' | 'G' | 'D';
const CITIES: City[] = ['P', 'G', 'D'];
const NAME: Record<City, string> = { P: 'Pune', G: 'Goa', D: 'Delhi' };
const TONE: Record<City, Tone> = { P: 'accent', G: 'info', D: 'success' };
const IN: City[][] = [
  ['P', 'G', 'D'],
  ['D', 'P', 'D'],
  ['G', 'P', 'G'],
];
const PY = [345, 465, 585];
const PART_X = 125;
const CELL = 38;
const BUCKET_X = 255;
const BCELL = 52;
const BGAP = 8;
const RED_X = 800;

const bucket = (rows: City[]) => CITIES.map((c) => rows.filter((r) => r === c).join(''));

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const bucketsOn = s >= 2 && s <= 5;
  const arrived = s >= 4 && s <= 5;
  const cost = s === 5;

  return (
    <>
      <SceneTitle sub="regroup rows across executors so each key lands in one partition">The shuffle</SceneTitle>
      <CodeBlock x={40} y={130} w={500} code={'df.groupBy("city").sum("amount")'} lineNumbers={false} show={s <= 5} />
      <Label x={950} y={163} size="sm" mono tone="ink" anchor="end" show={s >= 1 && s <= 5} delay={s === 1 ? 0.3 : 0}>
        destination = hash(city) % 3
      </Label>

      <Swimlane x={30} y={220} w={450} h={440} title="map side: end of stage 1" tone="muted" active={s >= 1 && s <= 2} show={s <= 5} />
      <Swimlane x={590} y={220} w={380} h={440} title="reduce side: stage 2" tone="warning" active={s >= 3 && s <= 4} show={s <= 5} />

      {/* map partitions */}
      {PY.map((y, i) => {
        const w = 3 * CELL + 2 * 6;
        return (
          <g key={`m${i}`}>
            <Box x={PART_X} y={y} w={150} h={76} tone="ink" fill="surface" show={s <= 5} />
            <Cells values={IN[i]!} x={PART_X - w / 2} y={y} cell={CELL} gap={6} indices={false} highlight={Object.fromEntries(IN[i]!.map((v, k) => [k, TONE[v]]))} show={s <= 5} stagger={0} />
          </g>
        );
      })}

      {/* shuffle files: one bucket per destination */}
      {PY.map((y, i) => (
        <Cells key={`b${i}`} values={bucket(IN[i]!)} x={BUCKET_X} y={y} cell={BCELL} gap={BGAP} indices={false} highlight={{ 0: TONE.P, 1: TONE.G, 2: TONE.D }} show={bucketsOn} delay={s === 2 ? 0.4 + i * 0.2 : 0} stagger={0.08} />
      ))}
      <Label x={BUCKET_X + 88} y={PY[2]! + 58} size="sm" tone="muted" show={bucketsOn} delay={s === 2 ? 1 : 0}>
        shuffle files on local disk
      </Label>
      <Label x={PART_X} y={292} size="sm" tone="muted" show={s <= 5}>
        partitions
      </Label>
      {[0, 1, 2].map((k) => (
        <Label key={`d${k}`} x={cellX(BUCKET_X, k, BCELL, BGAP)} y={292} size="sm" mono tone="muted" show={bucketsOn}>
          {`→${k}`}
        </Label>
      ))}

      {/* reducers */}
      {CITIES.map((city, k) => (
        <Box key={`r${k}`} x={RED_X} y={PY[k]!} w={300} h={90} tone={TONE[city]} fill={arrived ? 'soft' : 'surface'} show={s <= 5} glow={s === 4} glowTone={TONE[city]}>
          <Label y={-20} size="sm" tone="ink">{`partition ${k}: ${NAME[city]}`}</Label>
          <Label y={18} size="sm" mono tone={TONE[city]} show={arrived} delay={s === 4 ? 0.3 : 0}>
            {s >= 4 ? `${city}${city}${city}  → sum` : ''}
          </Label>
        </Box>
      ))}

      {/* fetch over the network */}
      {s === 3 &&
        PY.flatMap((y, i) =>
          CITIES.map((city, k) => {
            const n = IN[i]!.filter((r) => r === city).length;
            if (!n) return null;
            return <Travel key={`t${i}${k}`} path={[[cellX(BUCKET_X, k, BCELL, BGAP), y], [520, y], [560, PY[k]!], [RED_X - 150, PY[k]!]]} label={city.repeat(n)} tone={TONE[city]} duration={1.3} delay={0.3 + k * 0.45 + i * 0.12} absorb />;
          }),
        )}

      {/* costs */}
      <Meter x={40} y={705} w={270} value={s >= 2 ? (cost ? 1 : 0.7) : 0} tone="danger" label="write to disk" show={s >= 2 && s <= 5} duration={1.2} delay={s === 2 ? 0.6 : 0} />
      <Meter x={365} y={705} w={270} value={s >= 3 ? (cost ? 1 : 0.8) : 0} tone="danger" label="network" show={s >= 3 && s <= 5} duration={1.6} delay={s === 3 ? 0.4 : 0} />
      <Meter x={690} y={705} w={270} value={s >= 4 ? (cost ? 1 : 0.7) : 0} tone="danger" label="read back" show={s >= 4 && s <= 5} duration={1} delay={s === 4 ? 0.3 : 0} />

      {/* triggers and fixes */}
      <Label x={500} y={230} size="md" tone="warning" show={s === 6}>
        triggers a shuffle
      </Label>
      <Label x={500} y={290} size="sm" mono tone="ink" wrap={900} show={s === 6} delay={0.2}>
        groupBy · join (not broadcast) · distinct · orderBy · repartition · window PARTITION BY
      </Label>
      <Label x={500} y={400} size="md" tone="success" show={s === 6} delay={0.6}>
        makes it smaller
      </Label>
      <Label x={500} y={460} size="sm" tone="ink" show={s === 6} delay={0.8}>
        filter rows and select columns before the shuffle
      </Label>
      <Label x={500} y={510} size="sm" tone="ink" show={s === 6} delay={1}>
        sums and counts: partial totals per partition are shipped, not every row
      </Label>
      <Label x={500} y={560} size="sm" tone="ink" show={s === 6} delay={1.2}>
        join a small table by broadcasting it instead
      </Label>

      <Label x={500} y={400} size="md" tone="ink" wrap={860} show={s === 7} delay={0.3}>
        Hash each key to a destination, write buckets to local disk, fetch every bucket over the network. Disk, network and a wait.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Regroup by key',
  steps: [
    { caption: 'We want the total per city. The rows sit in 3 partitions on different executors, and every partition holds a mix of **Pune**, **Goa** and **Delhi**. To sum Pune, all Pune rows must meet in one place.', duration: 11000 },
    { caption: 'At the end of stage 1, each task (the **map side**) computes a destination for every row: `hash(city) % 3`. A hash turns a value into a number, always the same for the same value, so every Pune row everywhere gets the same destination. Here Pune happens to get 0, Goa 1, Delhi 2.', duration: 14000 },
    { caption: 'Each map task sorts its rows into **one bucket per destination** and writes them to **shuffle files** on its executor\'s local disk.', duration: 9500 },
    {
      caption: 'Stage 2 starts. Each task on the **reduce side** fetches its bucket from **every** map task\'s files, over the network. The Pune partition pulls Pune rows from all three.',
      duration: 11500,
      checkpoint: {
        prompt: 'Partitions 1, 2 and 3 all hold Pune rows. Where do those rows go?',
        options: ['Each stays where it is', 'All to the same destination partition, because the same key always gets the same hash', 'They are spread evenly across all three destinations'],
        answer: 1,
        explanation: 'hash(city) % 3 is the same for every Pune row, so every map task puts them in the same bucket, and one reduce task fetches them all.',
      },
    },
    { caption: 'Now each reduce task holds **every** row for its city and can sum it. The regrouping is done.', duration: 7500 },
    { caption: 'Why it is expensive: rows are turned into bytes, **written to disk**, sent across the **network**, **read back** and turned into rows again. Big buckets can overflow memory and spill. And stage 2 waits until every map task has finished.', duration: 13000 },
    { caption: 'Shuffles come from wide transformations. Shrink them: filter and select first, let Spark ship partial totals for sums and counts, and broadcast small tables in joins.', duration: 11000 },
    { caption: 'Interview answer: a shuffle regroups rows by key across executors. Map tasks hash each key to a destination and write buckets to local shuffle files; reduce tasks fetch their bucket from every map task over the network. Disk, network and the stage wait make it expensive, so shrink the data before it.', duration: 13000 },
  ],
  Scene,
});
