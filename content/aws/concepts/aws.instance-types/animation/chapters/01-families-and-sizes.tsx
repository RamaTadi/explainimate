'use client';
import { Box, Label, Meter, SceneTitle, Table, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   vCPU bars info · memory bars accent · the chosen family success
 *   burst credits warning · name parts: family info, generation faint, size accent
 */

const FAMILIES = [
  { f: 'm', name: 'general purpose', gibPerCpu: 4, x: 200 },
  { f: 'c', name: 'compute optimised', gibPerCpu: 2, x: 500 },
  { f: 'r', name: 'memory optimised', gibPerCpu: 8, x: 800 },
];
const MAX_CPU = 8;
const MAX_GIB = 64;
const CARD_Y = 440;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const cards = s >= 1 && s <= 3;
  const vcpu = s >= 2 ? 8 : 2; // large = 2 vCPU, 2xlarge = 8 vCPU
  const size = s >= 2 ? '2xlarge' : 'large';

  return (
    <>
      <SceneTitle sub="family = shape, size = how big">Instance families and sizes</SceneTitle>

      {/* step 0: reading the name */}
      <Box x={330} y={330} w={120} h={110} label="m" sub="family" labelSize="xl" mono tone="info" fill="soft" show={s === 0} delay={0.4} />
      <Box x={470} y={330} w={120} h={110} label="5" sub="generation" labelSize="xl" mono tone="faint" fill="soft" show={s === 0} delay={1} />
      <Box x={660} y={330} w={220} h={110} label=".large" sub="size" labelSize="xl" mono tone="accent" fill="soft" show={s === 0} delay={1.6} />
      <Label x={500} y={480} size="sm" tone="muted" wrap={800} show={s === 0} delay={2.2}>
        family = the shape (CPU-to-memory balance), size = how big
      </Label>

      {/* steps 1-3: family cards with CPU and memory bars */}
      {FAMILIES.map((fam) => {
        const gib = vcpu * fam.gibPerCpu;
        const chosen = s === 3 && fam.f === 'r';
        const tone: Tone = chosen ? 'success' : 'ink';
        return (
          <g key={fam.f}>
            <Box x={fam.x} y={CARD_Y} w={260} h={380} tone={tone} fill="surface" glow={chosen} glowTone="success" show={cards} />
            <Label x={fam.x} y={CARD_Y - 135} size="xl" mono weight={700} tone={chosen ? 'success' : 'ink'} show={cards}>
              {fam.f}
            </Label>
            <Label x={fam.x} y={CARD_Y - 80} size="sm" tone="muted" show={cards}>
              {fam.name}
            </Label>
            <Label x={fam.x} y={CARD_Y - 40} size="sm" mono show={cards}>
              {`${fam.f}5.${size}`}
            </Label>
            <Meter x={fam.x - 105} y={CARD_Y + 20} w={210} h={18} value={vcpu / MAX_CPU} tone="info" label="vCPU" valueLabel={String(vcpu)} duration={1.4} show={cards} />
            <Meter x={fam.x - 105} y={CARD_Y + 100} w={210} h={18} value={gib / MAX_GIB} tone="accent" label="memory" valueLabel={`${gib} GiB`} duration={1.4} show={cards} />
            <Label x={fam.x} y={CARD_Y + 165} size="xs" tone="muted" show={cards}>
              {`${fam.gibPerCpu} GiB per vCPU`}
            </Label>
          </g>
        );
      })}
      <Label x={500} y={690} size="sm" tone="muted" wrap={860} show={s === 2} delay={1.6}>
        large → xlarge → 2xlarge: each step doubles CPU and memory (and roughly the price).
      </Label>
      <Label x={500} y={690} size="sm" tone="success" weight={650} wrap={860} show={s === 3} delay={0.6}>
        a cache needs memory, not CPU: r
      </Label>

      {/* step 4: burstable t */}
      <Box x={500} y={250} w={460} h={80} label="t3: burstable" sub="low baseline CPU + credits" labelSize="md" tone="warning" fill="soft" show={s === 4} />
      <Meter x={270} y={360} w={460} h={20} value={0.15} tone="info" label="baseline CPU" valueLabel="low" duration={1} show={s === 4} delay={0.4} />
      <Meter key="credits" x={270} y={450} w={460} h={20} value={s === 4 ? 0.1 : 0.9} tone="warning" label="burst credits" valueLabel="draining" duration={4} show={s === 4} delay={1.2} />
      <Label x={500} y={560} size="sm" tone="muted" wrap={820} show={s === 4} delay={3.6}>
        Fine for spiky, mostly idle apps. Under steady heavy load the credits run out and it slows down.
      </Label>

      {/* step 5: how to pick */}
      <Table
        x={60}
        y={190}
        columns={['the app is limited by…', 'choose']}
        colW={[480, 400]}
        rowH={66}
        rows={[
          ['CPU (encoding, busy API)', 'c'],
          ['memory (cache, big data in RAM)', 'r'],
          ['a bit of both / not sure', 'm'],
          ['mostly idle, short spikes', 't'],
        ]}
        highlightCols={{ 1: 'success' }}
        show={s === 5}
      />
      <Label x={500} y={560} size="sm" tone="ink" wrap={860} show={s === 5} delay={0.8}>
        Then measure real CPU and memory, and right-size.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Families and sizes',
  steps: [
    {
      caption: 'An instance type name has three parts. In `m5.large`, `m` is the **family**, `5` the **generation** (newer is usually faster and cheaper), and `large` the **size**.',
      duration: 10500,
    },
    {
      caption: 'The family sets the **shape**: how much memory you get per **vCPU** (virtual CPU). At size large all three have 2 vCPUs, but **m** has 8 GiB of memory, **c** has 4 and **r** has 16.',
      duration: 12000,
    },
    {
      caption: 'Sizes go large, xlarge, 2xlarge, and each step **doubles** both CPU and memory. At 2xlarge all three have 8 vCPUs; the memory is 32, 16 and 64 GiB. The shape stays the same as it grows.',
      duration: 12500,
    },
    {
      caption: 'You need a cache that holds lots of data in memory but does little computing. The memory-heavy family wins: **r** gives the most memory per vCPU, so you do not pay for idle CPUs.',
      duration: 11000,
      checkpoint: {
        prompt: 'An in-memory cache needs lots of memory and little CPU. Which family fits best?',
        options: ['c: compute optimised', 'r: memory optimised', 'm: general purpose'],
        answer: 1,
        explanation: 'r has the most memory per vCPU, so you buy memory without paying for CPUs that sit idle.',
      },
    },
    {
      caption: '**t** instances are cheap and **burstable**: a low baseline CPU, plus credits earned while idle and spent in short spikes. Under steady heavy load the credits drain and the server slows to its baseline.',
      duration: 12500,
    },
    {
      caption: 'The interview answer: find the bottleneck and match the family (c for CPU, r for memory, m when unsure, t for small spiky apps), pick a size, then watch real usage and right-size.',
      duration: 11000,
    },
  ],
  Scene,
});
