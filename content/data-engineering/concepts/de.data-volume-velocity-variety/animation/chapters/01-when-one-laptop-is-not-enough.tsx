'use client';
import { Box, Label, Meter, NetNode, SceneTitle, Table, Travel, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   volume info · velocity warning · variety success (each gauge and its items)
 *   the single laptop ink · many machines accent · overflow danger
 */

const LAPTOP: [number, number] = [250, 390];
const GX = 540;
const GW = 400;
const GAUGES: { id: string; label: string; tone: Tone; y: number; step: number }[] = [
  { id: 'volume', label: 'volume: how much', tone: 'info', y: 250, step: 1 },
  { id: 'velocity', label: 'velocity: how fast', tone: 'warning', y: 400, step: 2 },
  { id: 'variety', label: 'variety: how many shapes', tone: 'success', y: 550, step: 3 },
];
const VALUE: Record<string, Record<number, [number, string]>> = {
  volume: { 0: [0.05, '5 MB a day'], 1: [0.9, '~173 GB a day'] },
  velocity: { 0: [0.05, '1 file a day'], 2: [0.9, '2,000 events/s'] },
  variety: { 0: [0.05, 'one CSV'], 3: [0.8, '4 shapes'] },
};
const SHAPES: { label: string; ok: boolean }[] = [
  { label: 'rows', ok: true },
  { label: '{json}', ok: false },
  { label: 'log line', ok: false },
  { label: 'photo', ok: false },
];
const CLUSTER = [
  [160, 290],
  [340, 290],
  [160, 450],
  [340, 450],
] as const;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const gauges = s <= 4;
  const many = s === 4;

  return (
    <>
      <SceneTitle sub="when one machine can no longer keep up">The 3 Vs of big data</SceneTitle>

      {/* the single laptop and its disk */}
      <NetNode kind="client" x={LAPTOP[0]} y={LAPTOP[1]} size={120} label="one laptop" tone={s >= 1 ? 'danger' : 'ink'} glow={s === 3} show={s <= 3} />
      <Meter x={100} y={540} w={300} value={c.pick({ 0: 0.03, 1: 1 })} tone={s >= 1 ? 'danger' : 'muted'} label="disk" valueLabel={s >= 1 ? 'full in ~6 days' : 'tiny'} duration={2.5} delay={0.6} show={s <= 3} />

      {/* the three gauges */}
      {GAUGES.map((g) => {
        const [v, txt] = c.pick(VALUE[g.id]!);
        return <Meter key={g.id} x={GX} y={g.y} w={GW} h={20} value={v} tone={g.tone} label={g.label} valueLabel={txt} duration={2} delay={0.3} dim={(s >= 1 && s <= 3 && s !== g.step) || (s === 4 && g.id !== 'volume')} show={gauges} />;
      })}

      {/* step 1: volume piles up */}
      <Label x={GX + GW / 2} y={310} size="xs" tone="muted" wrap={GW} show={s === 1} delay={1.5}>about 63 TB a year (illustrative)</Label>

      {/* step 2: a stream that never stops */}
      {[0, 1, 2, 3, 4, 5].map((k) => (
        <Travel key={`ev-${k}`} path={[[40, 330 + (k % 3) * 30], [LAPTOP[0] - 65, LAPTOP[1]]]} label="click" size="xs" tone="warning" absorb show={s === 2} delay={0.3 + k * 0.35} duration={0.7} />
      ))}
      <Label x={GX + GW / 2} y={460} size="xs" tone="muted" wrap={GW} show={s === 2} delay={1.5}>172.8 million events a day, never stopping</Label>

      {/* step 3: many shapes; the laptop's CSV tool reads only one */}
      {SHAPES.map((sh, k) => (
        <Travel key={`sh-${sh.label}`} path={[[420, 150], [420, 290 + k * 52]]} label={sh.label} size="xs" tone={sh.ok ? 'success' : 'danger'} show={s === 3} delay={0.3 + k * 0.3} duration={0.8} />
      ))}
      <Label x={GX + GW / 2} y={610} size="xs" tone="muted" wrap={GW} show={s === 3} delay={1.6}>a one-format tool can't read the rest</Label>

      {/* step 4: spread the data and the work over many machines */}
      {CLUSTER.map(([x, y], i) => (
        <NetNode key={`m-${i}`} kind="server" x={x} y={y} size={84} label={`machine ${i + 1}`} tone="accent" glow={many} show={many} delay={0.3 + i * 0.2} />
      ))}

      <Label x={250} y={580} size="sm" tone="accent" show={many} delay={1.2}>each holds a quarter of the data</Label>

      {/* step 5: each V has its own fix */}
      <Table
        x={60}
        y={190}
        columns={['V', 'question', 'usual fix']}
        colW={[160, 270, 450]}
        rowH={62}
        rows={[
          ['volume', 'how much?', 'many machines share the work'],
          ['velocity', 'how fast?', 'process continuously'],
          ['variety', 'how many shapes?', 'store any format, parse later'],
        ]}
        show={s >= 5}
      />
      <Box x={500} y={540} w={880} h={70} tone="muted" fill="surface" show={s >= 5} delay={0.6}>
        <Label size="sm">Big data is relative: a 5 MB CSV a day is not big data.</Label>
      </Box>
    </>
  );
}

export default defineChapter({
  title: 'When one laptop is not enough',
  steps: [
    { caption: 'One laptop, one small CSV file a day. Three gauges measure the data: **volume**, **velocity**, **variety**. All three are low, and the laptop copes fine.', duration: 8000 },
    { caption: '**Volume** is how much data there is. A website logging every click (illustrative: 2,000 a second, about 1 KB each) makes about 173 GB a day. The laptop\'s 1 TB disk is full in about six days.', duration: 11000 },
    { caption: '**Velocity** is how fast data arrives, and how fast you must react. The clicks never stop: 172.8 million a day. A fraud check cannot wait for tomorrow\'s batch.', duration: 9500 },
    { caption: '**Variety** is how many different shapes arrive: table rows, JSON events, log lines, photos. A tool that reads only one format cannot handle the rest.', duration: 9000 },
    {
      caption: 'The usual fix for volume is not a bigger laptop. Split the data across **many machines**, let each process its share at the same time, and combine the results.',
      duration: 10000,
      checkpoint: {
        prompt: 'The disk fills in six days and keeps growing. What is the usual fix for volume?',
        options: ['Buy a laptop with a bigger disk', 'Split the data and the work across many machines'],
        answer: 1,
        explanation: 'A bigger machine only delays the problem. Spreading data and work across many machines grows with the data: add machines as it grows.',
      },
    },
    { caption: 'The interview answer: big data is data one machine can\'t keep up with. Volume is how much, velocity how fast, variety how many shapes. Each has its own fix, and small data needs none of them.', duration: 10500 },
  ],
  Scene,
});
