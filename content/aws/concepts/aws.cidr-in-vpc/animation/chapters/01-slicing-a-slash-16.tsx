'use client';
import { Arrow, Box, Cells, Label, SceneTitle, Table, cellX, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   whole VPC range accent · public subnets info · private subnets success
 *   a tier added later warning · free blocks faint · overlap / conflict danger
 * The grid is exact: 16 x 16 = 256 blocks of /24, block k = 10.0.k.0/24.
 */

const GX = 60;
const CELL = 26;
const GAP = 4;
const GY = 230;
const ROW = CELL + GAP;
const PUBLIC = [0, 1, 2];
const PRIVATE = [10, 11, 12];
const DB = [20, 21, 22];
const blockXY = (k: number): [number, number] => [cellX(GX, k % 16, CELL, GAP), GY + Math.floor(k / 16) * ROW];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const grid = s >= 1 && s <= 5;
  const toneOf = (k: number): Tone | undefined => {
    if (s === 2 && k === 1) return 'accent';
    if (s >= 3 && PUBLIC.includes(k)) return 'info';
    if (s >= 3 && PRIVATE.includes(k)) return 'success';
    if (s >= 4 && DB.includes(k)) return 'warning';
    return undefined;
  };
  const rows = Array.from({ length: 16 }, (_, r) => r);
  const used = s >= 4 ? 9 : s >= 3 ? 6 : 0;

  return (
    <>
      <SceneTitle sub="carve the VPC range into subnets, with room to grow">Planning VPC CIDR ranges</SceneTitle>

      {/* step 0: one undivided block */}
      <Box x={300} y={455} w={480} h={480} tone="accent" fill="soft" label="10.0.0.0/16" sub="65,536 addresses" mono labelSize="lg" show={s === 0} />
      <Label x={790} y={455} size="sm" wrap={330} show={s === 0} delay={0.6}>
        16 free bits: 2^16 = 65,536 addresses, too many for one flat network
      </Label>

      {/* the grid of 256 /24 blocks */}
      {rows.map((r) => (
        <Cells
          key={`r${r}`}
          values={Array.from({ length: 16 }, () => null)}
          x={GX}
          y={GY + r * ROW}
          cell={CELL}
          gap={GAP}
          indices={false}
          highlight={Object.fromEntries(Array.from({ length: 16 }, (_, i) => [i, toneOf(r * 16 + i)]).filter(([, t]) => t))}
          dim={s === 5 ? Array.from({ length: 16 }, (_, i) => i) : []}
          show={grid}
          delay={s === 1 ? r * 0.06 : 0}
          stagger={0.01}
        />
      ))}
      <Label x={300} y={GY + 16 * ROW + 12} size="sm" tone="muted" show={grid}>
        each square = one /24 = 256 addresses
      </Label>
      <Label x={790} y={330} size="md" show={s === 1} delay={1.2} wrap={330}>
        65,536 / 256 = 256 squares
      </Label>
      <Label x={790} y={420} size="sm" tone="muted" show={s === 1} delay={1.6} mono>
        {'square k = 10.0.k.0/24\nk = 0 … 255, row by row'}
      </Label>

      {/* step 2: zoom into one /24 */}
      <Arrow from={blockXY(1)} to={[575, 250]} tone="accent" bend={-0.15} trim={[16, 10]} show={s === 2} />
      <Table
        columns={['address', 'kept for']}
        rows={[['10.0.1.0', 'the network'], ['10.0.1.1', 'VPC router'], ['10.0.1.2', 'DNS server'], ['10.0.1.3', 'future use'], ['10.0.1.255', 'last address']]}
        x={580}
        y={250}
        colW={[190, 200]}
        rowH={46}
        label="10.0.1.0/24: 5 reserved"
        show={s === 2}
        delay={0.5}
        stagger={0.15}
      />
      <Label x={775} y={560} size="md" tone="accent" show={s === 2} delay={1.6}>
        256 − 5 = 251 usable
      </Label>

      {/* step 3-4: the plan */}
      <Label x={580} y={260} size="sm" tone="info" anchor="start" mono show={s >= 3 && s <= 4} delay={s === 3 ? 0.4 : 0}>
        {'public  10.0.0-2.0/24'}
      </Label>
      <Label x={580} y={310} size="sm" tone="success" anchor="start" mono show={s >= 3 && s <= 4} delay={s === 3 ? 0.8 : 0}>
        {'private 10.0.10-12.0/24'}
      </Label>
      <Label x={580} y={360} size="sm" tone="warning" anchor="start" mono show={s === 4} delay={0.4}>
        {'db      10.0.20-22.0/24'}
      </Label>
      <Label x={580} y={430} size="sm" tone="muted" anchor="start" wrap={380} show={s >= 3 && s <= 4} delay={s === 3 ? 1.2 : 0}>
        one subnet per AZ per tier, with gaps left between tiers
      </Label>
      <Label x={775} y={520} size="md" show={s >= 3 && s <= 4} delay={s === 3 ? 1.6 : 0.8}>
        {`${256 - used} of 256 blocks still free`}
      </Label>

      {/* step 5: overlap */}
      <Box x={775} y={270} w={360} h={70} tone="accent" label="your VPC 10.0.0.0/16" mono labelSize="sm" show={s === 5} />
      <Box x={775} y={380} w={360} h={70} tone="danger" label="office 10.0.0.0/16" mono labelSize="sm" glow={s === 5} glowTone="danger" show={s === 5} delay={0.4} />
      <Label x={775} y={460} size="sm" tone="danger" wrap={360} show={s === 5} delay={1}>
        to 10.0.5.9: which network? routing breaks
      </Label>
      <Box x={775} y={560} w={360} h={70} tone="success" label="office 172.16.0.0/16" mono labelSize="sm" show={s === 5} delay={2} />
      <Label x={775} y={630} size="sm" tone="success" show={s === 5} delay={2.4}>
        no overlap: the two can connect
      </Label>

      <Label x={500} y={430} size="md" wrap={820} show={s === 6} delay={0.2}>
        A /16 holds 65,536 addresses, carved into subnets such as 256 × /24 with 251 usable each. Size it for growth, leave gaps between tiers, and never overlap a network you might connect to.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Slicing a /16',
  steps: [
    { caption: 'Your VPC owns `10.0.0.0/16`: 16 free bits, so **65,536** addresses. You never use it as one flat network. You slice it into **subnets**, smaller ranges that each hold one group of servers.', duration: 11500 },
    { caption: 'Slice it into `/24` blocks. A `/24` has 8 free bits, so 256 addresses, and 65,536 / 256 gives **256 blocks**. Square k is `10.0.k.0/24`, from `10.0.0.0/24` to `10.0.255.0/24`.', duration: 12500 },
    {
      caption: 'Zoom into `10.0.1.0/24`. AWS keeps **five addresses in every subnet**: the first four and the last. The network address, the VPC router, the DNS server, one for future use, and `.255`. That leaves **251** for your servers.',
      duration: 13500,
      checkpoint: {
        prompt: 'A `/24` subnet holds 256 addresses. How many can your servers actually use in AWS?',
        options: ['256', '254', '251'],
        answer: 2,
        explanation: 'AWS reserves five per subnet: the first four (network, router, DNS, future use) and the last.',
      },
    },
    { caption: 'A typical plan: one **public** subnet per Availability Zone (`10.0.0–2`) and one **private** subnet per zone (`10.0.10–12`). The gap between them is deliberate.', duration: 11500 },
    { caption: 'Months later you add a database tier. It slots into `10.0.20–22` without renumbering anything, and 247 blocks are still free. Size the VPC for growth: its main range can\'t be changed later.', duration: 12000 },
    { caption: 'One more rule: **never overlap**. If your office also uses `10.0.0.0/16`, a packet for `10.0.5.9` could mean either network, so the two can\'t be connected. Give every network its own block.', duration: 12500 },
    { caption: 'The interview answer: a `/16` VPC has 65,536 addresses, carved into subnets such as `/24`s with 251 usable each because AWS reserves five. Size it for growth, leave gaps between tiers, and keep it clear of every network you might connect to.', duration: 13000 },
  ],
  Scene,
});
