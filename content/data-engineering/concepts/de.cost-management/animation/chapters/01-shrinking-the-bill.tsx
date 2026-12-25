'use client';
import { Box, CodeBlock, Counter, Label, Meter, SceneTitle, Swimlane, Table, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   hot tier warning · cold tier info · compute accent · jobs running success
 *   savings success · risks danger
 */

// 10 blocks of 20 TB each, by age: 2 newer than 90 days, 5 between 90 days and a year, 3 older than a year.
const BLOCKS = [
  { id: 'b0', age: '< 90 d' },
  { id: 'b1', age: '< 90 d' },
  { id: 'b2', age: '< 1 y' },
  { id: 'b3', age: '< 1 y' },
  { id: 'b4', age: '< 1 y' },
  { id: 'b5', age: '< 1 y' },
  { id: 'b6', age: '< 1 y' },
  { id: 'b7', age: '> 1 y' },
  { id: 'b8', age: '> 1 y' },
  { id: 'b9', age: '> 1 y' },
];
const slot = (i: number, top: number) => ({ x: 92 + (i % 5) * 84, y: top + 104 + Math.floor(i / 5) * 50 });

// Illustrative monthly costs, computed:
// compute 24 h * $10 * 30 = 7,200 → 4 h * $10 * 30 = 1,200 → half-size 4 h * $5 * 30 = 600
// storage 200 TB * $20 = 4,000 → 40 * 20 + 160 * 4 = 1,440 → 40 * 20 + 100 * 4 = 1,200
const COMPUTE = [7200, 7200, 7200, 1200, 600, 600, 600];
const STORAGE = [4000, 1440, 1200, 1200, 1200, 1200, 1200];
const usd = (v: number) => `$${Math.round(v).toLocaleString('en-US')}`;

const RULE = `lifecycle rule, raw/ :
  90 days  -> cold tier
  365 days -> delete`;

const HOURS = Array.from({ length: 24 }, (_, h) => h);
const JOB = (h: number) => h >= 2 && h < 6;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const panels = s <= 4;
  const tiered = s >= 1;
  const expired = s >= 2;
  const autoStop = s >= 3;
  const nodes = s >= 4 ? 4 : 8;
  const compute = COMPUTE[s] ?? 600;
  const storage = STORAGE[s] ?? 1200;

  // place each block: hot lane while young or before tiering, cold lane otherwise
  let hot = 0;
  let cold = 0;
  const placed = BLOCKS.map((b, i) => {
    const isOld = i >= 2;
    if (!tiered || !isOld) return { ...b, ...slot(hot++, 150), tone: 'warning' as Tone, gone: false };
    const gone = expired && i >= 7;
    return { ...b, ...slot(cold++, 345), tone: 'info' as Tone, gone };
  });

  return (
    <>
      <SceneTitle sub="measure, then pull the biggest lever">Controlling pipeline cost</SceneTitle>

      {/* storage */}
      <Swimlane x={40} y={150} w={440} h={180} tone="warning" title="hot tier" sub="fast reads · $20 per TB a month" show={panels} active={s === 0} />
      <Swimlane x={40} y={345} w={440} h={180} tone="info" title="cold tier" sub="slow reads, fee per read · $4 per TB" show={panels} active={s === 1 || s === 2} />
      {placed.map((b) => (
        <Box key={b.id} x={b.x} y={b.y} w={74} h={42} radius={6} tone={b.tone} fill="soft" label={b.age} labelSize="xs" show={panels && !b.gone} />
      ))}
      <Label x={260} y={545} size="xs" tone="faint" show={panels}>
        each block is 20 TB · all prices illustrative
      </Label>
      <Label x={260} y={500} size="xs" tone="danger" weight={650} show={s === 2} delay={0.8}>
        3 blocks past the 1-year retention: deleted
      </Label>

      {/* step 1-2: tiers and the lifecycle rule, on the right */}
      <Box x={740} y={240} w={420} h={130} tone="info" fill="soft" show={s === 1}>
        <Label y={-30} size="sm" weight={650} tone="info">160 TB older than 90 days</Label>
        <Label y={12} size="sm">rarely read: move it to cold</Label>
        <Label y={44} size="xs" tone="muted">keep data dashboards read in hot</Label>
      </Box>
      <CodeBlock x={530} y={180} w={430} lang="text" lineNumbers={false} code={RULE} highlight={[2, 3]} show={s === 2} />
      <Label x={745} y={365} size="xs" tone="muted" wrap={420} show={s === 2} delay={0.6}>
        set once; the storage applies it every day
      </Label>

      {/* compute */}
      <Swimlane x={520} y={150} w={440} h={375} tone="accent" title="compute cluster" sub={autoStop ? 'stops when idle' : 'on 24 hours a day'} show={panels && (s === 0 || s >= 3)} active={s >= 3} />
      {HOURS.map((h) => (
        <g key={h}>
          <Box x={545 + h * 17} y={280} w={14} h={30} radius={3} tone="accent" fill={!autoStop || JOB(h) ? 'solid' : 'surface'} show={panels && (s === 0 || s >= 3)} delay={s === 3 ? 0.4 : 0} />
          <Box x={545 + h * 17} y={326} w={14} h={30} radius={3} tone="success" fill={JOB(h) ? 'solid' : 'surface'} show={panels && (s === 0 || s >= 3)} />
        </g>
      ))}
      <Label x={540} y={250} anchor="start" size="xs" tone="accent" show={panels && (s === 0 || s >= 3)}>
        {autoStop ? 'cluster on: 4 hours' : 'cluster on: 24 hours'}
      </Label>
      <Label x={540} y={362} anchor="start" size="xs" tone="success" show={panels && (s === 0 || s >= 3)}>
        jobs running: 4 hours
      </Label>
      {Array.from({ length: 8 }, (_, n) => (
        <Box key={n} x={570 + n * 50} y={420} w={40} h={40} radius={6} tone="accent" fill="soft" show={panels && (s === 0 || s >= 3) && n < nodes} />
      ))}
      <Label x={740} y={466} size="xs" tone="muted" show={panels && (s === 0 || s >= 3)}>
        {s >= 4 ? '4 machines, 50% busy' : '8 machines'}
      </Label>
      <Label x={740} y={496} size="xs" tone="muted" show={panels && s === 3} delay={0.6}>
        machines only 25% busy while jobs run
      </Label>

      {/* the bill */}
      <Meter x={40} y={612} w={620} h={18} value={compute / 7200} tone="accent" label="compute" valueLabel={usd(compute)} show={s <= 5} />
      <Meter x={40} y={686} w={620} h={18} value={storage / 7200} tone="warning" label="storage" valueLabel={usd(storage)} show={s <= 5} />
      <Counter x={820} y={640} value={compute + storage} format={usd} size="xl" tone={s >= 4 ? 'success' : 'ink'} label="MONTHLY TOTAL" show={s <= 5} />

      {/* step 5: trade-offs */}
      <Table
        x={60}
        y={170}
        columns={['lever', 'check first']}
        colW={[300, 580]}
        rowH={60}
        rows={[
          ['cold tier', 'slow reads, fee per read'],
          ['lifecycle delete', 'permanent: agree retention'],
          ['auto-stop, smaller', 'jobs still meet the deadline'],
        ]}
        highlightRows={{ 0: 'danger', 1: 'danger', 2: 'danger' }}
        show={s === 5}
      />
      <Label x={500} y={460} size="sm" tone="muted" wrap={860} show={s === 5} delay={0.6}>
        then compare the bill before and after, and set a budget alert
      </Label>

      {/* step 6: summary */}
      <Box x={500} y={270} w={860} h={70} tone="ink" fill="soft" label="measure: split the bill, find the biggest line" labelSize="sm" show={s >= 6} />
      <Box x={500} y={360} w={860} h={70} tone="accent" fill="soft" label="compute: stop when idle, right-size" labelSize="sm" show={s >= 6} delay={0.2} />
      <Box x={500} y={450} w={860} h={70} tone="info" fill="soft" label="storage: cold tier + lifecycle rules" labelSize="sm" show={s >= 6} delay={0.4} />
      <Box x={500} y={540} w={860} h={70} tone="danger" fill="soft" label="check each trade-off before and after" labelSize="sm" show={s >= 6} delay={0.6} />
    </>
  );
}

export default defineChapter({
  title: 'Shrinking the bill',
  steps: [
    {
      caption: 'An illustrative monthly bill: a **cluster** (the machines that run jobs) on all day at $10 an hour, and 200 TB in fast storage. **$11,200**. Step one is always to split the bill into lines and find the biggest.',
      duration: 10500,
    },
    {
      caption: 'Lever 1, **storage tiers**: the **cold tier** costs a fifth as much but is slower to read and charges per read. 160 TB is older than 90 days and rarely read, so it moves to cold. Storage falls to $1,440.',
      duration: 11000,
    },
    {
      caption: 'Lever 2, a **lifecycle rule**: a setting that moves or deletes data by age, automatically. Data older than a year has passed its agreed **retention period**, so it is deleted. Storage falls to $1,200.',
      duration: 10500,
    },
    {
      caption: 'Lever 3, compute: the jobs run 4 hours, the cluster is on for 24. Set it to stop when idle and you pay for 4 hours: compute falls to **$1,200**.',
      duration: 10000,
      checkpoint: {
        prompt: 'Compute is billed per hour the cluster is on. Jobs run 4 hours a day, the cluster is on 24. If it stops when idle, what does compute cost?',
        options: ['$7,200: the same', '$1,200', '$3,600'],
        answer: 1,
        explanation: '4 hours × $10 × 30 days = $1,200. The other 20 hours a day were paying for an idle cluster.',
      },
    },
    {
      caption: '**Right-sizing**: the machines are only a quarter busy, so half as many still finish on time. Compute falls to $600, and the total to **$1,800**.',
      duration: 9000,
    },
    {
      caption: 'Each lever has a risk to check first: cold reads are slow, deletes are permanent, a small cluster may miss the deadline. Then compare the bill before and after and set a budget alert.',
      duration: 10000,
    },
    {
      caption: 'The interview answer: measure first, then attack the biggest line. Stop and right-size compute, tier cold data, let lifecycle rules move and expire it, and check each trade-off.',
      duration: 9500,
    },
  ],
  Scene,
});
