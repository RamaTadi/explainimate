'use client';
import { Arrow, Box, Cells, Label, SceneTitle, Table, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   time the system is up: plain squares (muted) · downtime danger
 *   the zoom (one square blown up) accent · redundancy (a second copy) success
 * Downtime figures are computed from a 365-day year: (1 - availability) x 8,760 hours.
 */

const CELL = 34;
const GAP = 4;
const ROWS = Array.from({ length: 10 }, (_, r) => r);
const rowY = (r: number) => 210 + r * (CELL + GAP);
const BLANK = Array.from({ length: 10 }, () => '');
const LX = 60;
const RX = 560;

/** Which squares of a 10x10 grid are red: a count from the bottom-right corner. */
function red(r: number, n: number): Record<number, Tone> {
  const out: Record<number, Tone> = {};
  for (let i = 0; i < n; i++) {
    const idx = 99 - i;
    if (Math.floor(idx / 10) === r) out[idx % 10] = 'danger';
  }
  return out;
}

const RIGHT_RED: Record<number, number> = { 1: 10, 2: 1, 3: 1 };
const NINES: Record<number, { a: string; down: string }> = {
  0: { a: '99%', down: '3.65 days down per year' },
  1: { a: '99.9%', down: '8.8 hours down per year' },
  2: { a: '99.99%', down: '53 minutes down per year' },
  3: { a: '99.999%', down: '5 minutes down per year' },
};

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const grids = s <= 3;
  const zoom = s >= 1 && s <= 3;
  const n = c.pick(NINES);
  const rightRed = RIGHT_RED[s] ?? 0;

  return (
    <>
      <SceneTitle sub="every extra nine cuts the downtime by ten">Availability and the nines</SceneTitle>

      {/* left: one year as 100 squares */}
      <Label x={LX} y={170} anchor="start" size="sm" tone="muted" show={grids}>
        one year: 1 square = 1% = 3.65 days
      </Label>
      {ROWS.map((r) => (
        <Cells key={`l${r}`} x={LX} y={rowY(r)} cell={CELL} gap={GAP} values={BLANK} indices={false} highlight={red(r, 1)} show={grids} delay={r * 0.04} />
      ))}

      {/* right: that one red square, blown up into 100 smaller squares */}
      <Label x={RX} y={170} anchor="start" size="sm" tone="accent" show={zoom}>
        that square, zoomed: 1 small = 53 min
      </Label>
      <Arrow from={[LX + 9 * (CELL + GAP) + CELL / 2 + 22, rowY(9)]} to={[RX - 16, rowY(5)]} tone="accent" bend={0.15} show={zoom} />
      {ROWS.map((r) => (
        <Cells key={`r${r}`} x={RX} y={rowY(r)} cell={CELL} gap={GAP} values={BLANK} indices={false} highlight={red(r, rightRed)} show={zoom} delay={0.3 + r * 0.04} />
      ))}
      <Label x={RX + 10 * (CELL + GAP) - GAP} y={rowY(9) + 44} anchor="end" size="xs" tone="danger" show={s === 3} delay={0.4}>
        ↑ only a tenth of this one
      </Label>

      <Box key={n.a} x={500} y={665} w={640} h={70} label={`${n.a} available → ${n.down}`} labelSize="sm" tone="danger" fill="soft" show={grids} glow={s === 2} glowTone="danger" />

      {/* chains multiply */}
      {[
        { x: 200, l: 'load balancer' },
        { x: 500, l: 'app server' },
        { x: 800, l: 'database' },
      ].map((b, i) => (
        <Box key={b.l} x={b.x} y={260} w={220} h={80} label={b.l} sub="99.9%" labelSize="sm" tone="ink" show={s === 4} delay={i * 0.3} />
      ))}
      {[350, 650].map((x) => (
        <Label key={x} x={x} y={260} size="md" tone="muted" show={s === 4} delay={0.9}>
          ×
        </Label>
      ))}
      <Label x={500} y={400} size="md" mono tone="danger" show={s === 4} delay={1.4}>
        0.999 × 0.999 × 0.999 ≈ 99.7%
      </Label>
      <Label x={500} y={460} size="sm" tone="muted" wrap={920} show={s === 4} delay={2}>
        about 26 hours down per year: all three must be up
      </Label>

      {/* redundancy adds */}
      <Box x={300} y={300} w={240} h={80} label="copy A" sub="99%" labelSize="sm" tone="success" show={s === 5} />
      <Box x={300} y={430} w={240} h={80} label="copy B" sub="99%" labelSize="sm" tone="success" show={s === 5} delay={0.4} />
      <Arrow from={[420, 300]} to={[560, 365]} tone="success" show={s === 5} delay={0.8} />
      <Arrow from={[420, 430]} to={[560, 365]} tone="success" show={s === 5} delay={0.8} />
      <Label x={740} y={340} size="sm" mono tone="success" show={s === 5} delay={1.2}>
        down only if both are:
      </Label>
      <Label x={740} y={390} size="sm" mono tone="success" show={s === 5} delay={1.6}>
        1% × 1% = 0.01% → 99.99%
      </Label>
      <Label x={500} y={560} size="sm" tone="muted" wrap={860} show={s === 5} delay={2.2}>
        true only if the two copies fail independently (different machines, power, racks)
      </Label>

      {/* the summary */}
      <Table
        x={150}
        y={190}
        columns={['availability', 'downtime per year']}
        colW={[300, 400]}
        rowH={62}
        rows={[
          ['99%', '3.65 days'],
          ['99.9%', '8.8 hours'],
          ['99.99%', '53 minutes'],
          ['99.999%', '5 minutes'],
        ]}
        highlightRows={{ 1: 'accent' }}
        show={s >= 6}
      />
      <Label x={500} y={560} size="sm" tone="muted" wrap={860} show={s >= 6} delay={0.3}>
        in series availabilities multiply down; redundant copies push them up
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Zooming into a year',
  steps: [
    {
      caption: '**Availability** is the share of time a system is up and answering correctly. 99% sounds excellent, but draw a year as 100 squares: one square, **3.65 days**, is downtime.',
      duration: 11000,
    },
    {
      caption: 'Zoom into that one red square and split it into 100 smaller squares, each about 53 minutes. **99.9%** ("three nines") allows 0.1% downtime: ten small squares, **8.8 hours** a year.',
      duration: 13000,
    },
    {
      caption: '**99.99%** ("four nines") allows one small square: about **53 minutes** a year. Each extra nine divides the allowed downtime by ten.',
      duration: 11000,
      checkpoint: {
        prompt: '99.9% availability allows about 8.8 hours of downtime a year. About how much does 99.99% allow?',
        options: ['About 4 hours', 'About 53 minutes', 'About 5 minutes'],
        answer: 1,
        explanation: 'One more nine means ten times less downtime: 8.8 hours / 10 ≈ 53 minutes.',
      },
    },
    {
      caption: '**99.999%** ("five nines") is a tenth of one small square: about **5 minutes** a year, less than one slow deploy. Each nine is much harder and more expensive to reach than the last.',
      duration: 12000,
    },
    {
      caption: 'A request often needs several parts in a row: load balancer, app server, database. Every one must be up, so their availabilities **multiply**: three parts at 99.9% give about 99.7%, roughly 26 hours down a year.',
      duration: 14000,
    },
    {
      caption: 'Redundancy works the other way. With two copies, each up 99% of the time, the service is down only when both are down at once: 1% × 1% = 0.01%, so 99.99%, provided they fail independently.',
      duration: 14000,
    },
    {
      caption: 'The interview answer: availability is the fraction of time a system works. 99.9% is about 8.8 hours of downtime a year and each extra nine is ten times less. Parts in a chain multiply availability down; redundant copies raise it.',
      duration: 13000,
    },
  ],
  Scene,
});
