'use client';
import { Arrow, Box, Label, Meter, SceneTitle, Table, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   rungs not yet used muted · the rung being climbed accent · rungs already used success
 *   read load info · write load warning · overload danger
 * Load levels are illustrative: they show direction, not measurements.
 */

/** [rung, fixes, costs] from the bottom up. */
const RUNGS: [string, string, string][] = [
  ['measure + index', 'slow queries', 'almost nothing'],
  ['bigger machine', 'a bit of everything', 'money, and it has a ceiling'],
  ['cache hot reads', 'repeated reads', 'cached data can be stale'],
  ['read replicas', 'more reads', 'replication lag'],
  ['partition the data', 'writes, partly', 'app must know the split'],
  ['shard', 'writes', 'cross-shard queries, resharding'],
];
const RUNG_Y = [655, 570, 485, 400, 315, 230];
const RX = 240;

/** step → [reads, writes] load as a share of what one primary can take. */
const LOAD: Record<number, [number, number]> = {
  0: [0.92, 0.5],
  1: [0.62, 0.45],
  2: [0.45, 0.35],
  3: [0.3, 0.62],
  4: [0.2, 0.85],
  5: [0.2, 0.55],
  6: [0.2, 0.3],
};

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const on = s <= 6;
  const cur = s >= 1 && s <= 6 ? s - 1 : -1;
  const [reads, writes] = LOAD[Math.min(s, 6)]!;
  const rungTone = (i: number): Tone => (i === cur ? 'accent' : i < cur ? 'success' : 'muted');
  const load = (v: number, base: Tone): Tone => (v >= 0.8 ? 'danger' : base);

  return (
    <>
      <SceneTitle sub="cheapest first; stop at the rung that fixes it">Scaling a database</SceneTitle>

      {/* the ladder */}
      <Arrow from={[70, 700]} to={[70, 190]} head="none" tone="muted" show={on} />
      <Arrow from={[410, 700]} to={[410, 190]} head="none" tone="muted" show={on} />
      {RUNGS.map(([name], i) => (
        <Box key={name} x={RX} y={RUNG_Y[i]!} w={330} h={58} label={`${i + 1}  ${name}`} labelSize="sm" tone={rungTone(i)} fill={i === cur ? 'soft' : 'surface'} glow={i === cur} glowTone="accent" show={on} delay={s === 0 ? 0.15 * i : 0} />
      ))}
      <Label x={RX} y={725} size="xs" tone="faint" show={on}>
        simple and cheap
      </Label>
      <Label x={RX} y={170} size="xs" tone="faint" show={on}>
        complex and costly
      </Label>

      {/* the load on the one primary */}
      <Meter x={520} y={250} w={420} value={reads} tone={load(reads, 'info')} label="read load" valueLabel={reads >= 0.8 ? 'overloaded' : 'ok'} show={on} delay={0.8} duration={1.4} />
      <Meter x={520} y={340} w={420} value={writes} tone={load(writes, 'warning')} label="write load" valueLabel={writes >= 0.8 ? 'overloaded' : 'ok'} show={on} delay={0.8} duration={1.4} />
      <Label x={520} y={395} anchor="start" size="xs" tone="faint" show={on}>
        illustrative: share of what one primary can handle
      </Label>

      {/* what this rung fixes and costs */}
      <Label x={520} y={470} anchor="start" size="md" tone="accent" show={cur >= 0} key={`n-${cur}`}>
        {cur >= 0 ? RUNGS[cur]![0] : ''}
      </Label>
      <Label key={`f-${cur}`} x={520} y={530} anchor="start" size="sm" tone="success" show={cur >= 0} delay={0.4}>
        {cur >= 0 ? `fixes: ${RUNGS[cur]![1]}` : ''}
      </Label>
      <Label key={`c-${cur}`} x={520} y={580} anchor="start" size="sm" tone="danger" show={cur >= 0} delay={0.6}>
        {cur >= 0 ? `costs: ${RUNGS[cur]![2]}` : ''}
      </Label>
      <Label x={700} y={500} size="md" tone="danger" show={s === 0} delay={1.2}>
        "the database is slow"
      </Label>
      <Label x={520} y={650} anchor="start" size="sm" tone="muted" show={s === 3} delay={1}>
        meanwhile traffic grows: more writes too
      </Label>
      <Label x={520} y={650} anchor="start" size="sm" tone="danger" wrap={430} show={s === 4} delay={1.4}>
        every write still hits the one primary
      </Label>
      <Label x={520} y={650} anchor="start" size="sm" tone="success" wrap={430} show={s === 6} delay={1.4}>
        each shard takes only its share of writes
      </Label>

      <Table
        x={60}
        y={180}
        columns={['bottleneck', 'rungs that help']}
        colW={[360, 520]}
        rowH={62}
        rows={[
          ['slow queries', '1 index (and 2 scale up)'],
          ['too many reads', '3 cache, 4 replicas'],
          ['too many writes', '5 partition, 6 shard'],
        ]}
        highlightRows={{ 2: 'accent' }}
        show={s === 7}
      />
      <Label x={500} y={500} size="sm" tone="muted" wrap={820} show={s === 7} delay={0.6}>
        Measure first: which queries are slow, and how much of the load is reads versus writes.
      </Label>
      <Label x={500} y={380} size="md" wrap={840} show={s === 8} delay={0.2}>
        Measure, then climb from cheapest to most complex: index, bigger machine, cache, read replicas, partition, shard. Caches and replicas scale reads; only splitting the data scales writes.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Climb the ladder',
  steps: [
    { caption: '"The database is slow." Reads are overloading the single **primary**, the one database that takes all writes. Here is a ladder of fixes, cheapest and simplest at the bottom.', duration: 10500 },
    { caption: '**Rung 1: measure, then index.** Find the slow queries and add the right index, so the database stops scanning whole tables. It costs almost nothing, so it always comes first.', duration: 10500 },
    { caption: '**Rung 2: a bigger machine.** More memory and CPU, no code changes. It helps a bit with everything, but it costs money and there is always a biggest machine.', duration: 10000 },
    { caption: '**Rung 3: cache hot reads.** Popular results are served from a fast in-memory cache, so repeated reads never reach the database. The price: cached data can be stale.', duration: 10500 },
    { caption: '**Rung 4: read replicas**, copies that answer reads. Reads are now easy, but write load is climbing: every write still goes to the primary and is then copied to each replica.', duration: 11000 },
    {
      caption: '**Rung 5: partition the data.** Move a busy table to its own database, or split a huge table by date. For the first time, writes land on more than one machine.',
      duration: 11000,
      checkpoint: {
        prompt: 'Reads are fine, but writes now overload the single primary. Which fix helps?',
        options: ['Add more read replicas', 'A bigger cache', 'Split the data so writes land on different machines'],
        answer: 2,
        explanation: 'Caches and replicas only take reads off the primary. Every write still goes to it, so only splitting the data spreads writes.',
      },
    },
    { caption: '**Rung 6: shard.** Rows are split across many primaries by a shard key, so each takes only its share of writes. It is the most powerful rung and the most complex: cross-shard queries, resharding, more to run.', duration: 12000 },
    { caption: 'The rule behind the order: match the rung to the bottleneck. Slow queries need indexes, read load needs caches and replicas, and write load needs the data split.', duration: 10000 },
    { caption: 'The interview answer: measure, then climb from cheapest to most complex: index, bigger machine, cache, read replicas, partition, shard. Caches and replicas scale reads; only splitting the data scales writes.', duration: 11500 },
  ],
  Scene,
});
